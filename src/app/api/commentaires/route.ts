import { NextRequest, NextResponse } from "next/server";
import { readComments, addComment, deleteComment, updatePseudoInComments } from "@/lib/comments";

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  if (!slug) return NextResponse.json({ error: "slug manquant" }, { status: 400 });
  const comments = await readComments(slug);
  return NextResponse.json(comments);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { slug, visitorId, pseudo, text } = body;

  if (!slug || !visitorId || !pseudo || !text?.trim()) {
    return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
  }
  if (text.trim().length > 1000) {
    return NextResponse.json({ error: "Commentaire trop long (1000 car. max)" }, { status: 400 });
  }

  try {
    const comment = {
      id: crypto.randomUUID(),
      visitorId,
      pseudo: pseudo.trim().slice(0, 30),
      text: text.trim(),
      date: new Date().toISOString(),
    };
    const comments = await addComment(slug, comment);
    return NextResponse.json(comments);
  } catch {
    return NextResponse.json({ error: "Erreur d'écriture, réessaie." }, { status: 503 });
  }
}

export async function PATCH(req: NextRequest) {
  const { slug, visitorId, pseudo } = await req.json();
  if (!slug || !visitorId || !pseudo?.trim()) {
    return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
  }
  try {
    const comments = await updatePseudoInComments(slug, visitorId, pseudo.trim().slice(0, 30));
    return NextResponse.json(comments);
  } catch {
    return NextResponse.json({ error: "Erreur de mise à jour, réessaie." }, { status: 503 });
  }
}

export async function DELETE(req: NextRequest) {
  const { slug, commentId, visitorId } = await req.json();
  if (!slug || !commentId || !visitorId) {
    return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
  }

  try {
    const comments = await deleteComment(slug, commentId, visitorId);
    return NextResponse.json(comments);
  } catch {
    return NextResponse.json({ error: "Erreur de suppression, réessaie." }, { status: 503 });
  }
}
