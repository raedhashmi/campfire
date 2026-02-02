"use server";

import { prisma } from "@lib/prisma";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { emitter } from "@/app/lib/emitter";

async function getMyId() {
  const sessionId = (await cookies()).get("session_id")?.value;
  if (!sessionId) return null;
  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  return session?.userId || null;
}

export async function searchUsersAction(query: string) {
  const myId = await getMyId();
  if (!query || query.length < 2) return [];

  return await prisma.user.findMany({
    where: {
      OR: [
        { name: { contains: query} },
        { email: { contains: query} },
        { id: { contains: query } }
      ],
      NOT: { id: myId || "" }
    },
    take: 5,
    select: { id: true, name: true, email: true }
  });
}

export async function addFriendAction(targetId: string) {
  const myId = await getMyId();
  if (!myId) return { error: "Not logged in" };

  try {
    await prisma.friendship.create({
      data: { senderId: myId, receiverId: targetId, status: "PENDING" }
    });
    revalidatePath("/dashboard");
    return { success: true };
  } catch (e) {
    return { error: "Request already sent or already friends." };
  }
}

export async function updateUserAction(formData: { name: string, email: string }) {
  const myId = await getMyId();
  if (!myId) return { error: "Auth required" };

  await prisma.user.update({
    where: { id: myId },
    data: { 
      name: formData.name, 
      email: formData.email 
    }
  });

  revalidatePath("/dashboard");
  return { success: true };
}

export async function sendMessage(groupId: string, content: string) {
  const sessionId = (await cookies()).get("session_id")?.value;
  const session = await prisma.session.findUnique({ where: { id: sessionId } });
  if (!session) return { error: "Not logged in" };

  try {
      const newMessage = await prisma.message.create({
      data: { content, groupId, authorId: session.userId },
      include: { author: true } // Include author so name shows up live!
    });

    // BROADCAST TO ALL CONNECTED CLIENTS
    emitter.emit("new-message", newMessage);

    revalidatePath("/dashboard");
    return { success: true };
  } catch (e) {
    return { error: "Message failed to send" };
  }
}

export async function acceptFriend(friendshipId: string) {
  'use server';
  await prisma.friendship.update({
    where: { id: friendshipId },
    data: { status: 'ACCEPTED' },
  });
  revalidatePath('/dashboard');
}

export async function declineFriend(friendshipId: string) {
  'use server';
  await prisma.friendship.delete({
    where: { id: friendshipId },
  });
  revalidatePath('/dashboard');
}