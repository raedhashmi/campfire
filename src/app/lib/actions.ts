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

export async function searchForUsers(query: string) {
  const myId = await getMyId();
  if (!query || query.length < 2) return [];

  return await prisma.user.findMany({
    where: {
      OR: [
        { name: { contains: query } },
        { email: { contains: query } },
        { id: { contains: query } }
      ],
      NOT: { id: myId || "" }
    },
    take: 5,
    select: { id: true, name: true, email: true }
  });
}

export async function sendMessage(groupId: string, content: string) {
  const myId = await getMyId();
  if (!myId) return { error: "Unauth" };

  try {
    const newMessage = await prisma.message.create({
      data: { content, groupId, authorId: myId },
      include: { author: true }
    });

    // Fire the internal event for real-time streaming
    emitter.emit("new-message", newMessage);

    revalidatePath("/dashboard"); 
    return { success: true };
  } catch (e) {
    return { error: "Message failed to send" };
  }
}

export async function updateUserSettings(formData: { name: string, email: string }) {
  const myId = await getMyId();
  if (!myId) return { error: "Unauth" };

  try {
    await prisma.user.update({
      where: { id: myId },
      data: { name: formData.name, email: formData.email }
    });
    revalidatePath("/dashboard/settings");
    return { success: true };
  } catch (e) {
    return { error: "Failed to update profile." };
  }
}

export async function addFriendAction(targetId: string) {
  const myId = await getMyId();
  if (!myId) return { error: "Unauth" };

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


export async function declineFriendReq(friendshipId: string) {
  await prisma.friendship.delete({ where: { id: friendshipId } });
  revalidatePath('/dashboard');
}

export async function acceptFriendReq(friendshipId: string) {
  const friendship = await prisma.friendship.findUnique({ where: { id: friendshipId } });
  if (!friendship) return;

  await prisma.friendship.update({
    where: { id: friendshipId },
    data: { status: 'ACCEPTED' },
  });

  await prisma.group.create({
    data: {
      isGroup: false,
      members: {
        create: [
          { userId: friendship.senderId },
          { userId: friendship.receiverId }
        ]
      }
    }
  });

  revalidatePath('/dashboard');
}