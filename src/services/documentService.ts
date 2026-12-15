import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
} from "firebase/firestore";
import type { User } from "firebase/auth";
import { db, auth } from "../lib/firebase";
import { TransparencyDoc } from "../types/events";

export enum OperationType {
  CREATE = "create",
  UPDATE = "update",
  DELETE = "delete",
  LIST = "list",
  GET = "get",
  WRITE = "write",
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error("Firestore Error: ", JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const TRANSPARENCY_DOCS_COLLECTION = "transparency_documents";
export const BOOTSTRAPPED_ADMIN_EMAIL = "onegretedesign@gmail.com";

// Blueprint-synchronized validation constants (must match firebase-blueprint.json & firestore.rules)
export const DOC_CONSTRAINTS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMaxLength: 128,
  nameMaxLength: 200,
  descMaxLength: 1000,
  tagMaxLength: 80,
  linkMaxLength: 2048,
  backupLinkMaxLength: 2048,
} as const;

export function sanitizeDocumentId(rawId: string, fallbackIndex: number): string {
  const cleaned = rawId
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, DOC_CONSTRAINTS.idMaxLength);
  return cleaned.length > 0 ? cleaned : `doc-${Date.now()}-${fallbackIndex}`;
}

export function validateDocumentForCloud(d: TransparencyDoc): string | null {
  const name = (d.name || "").trim();
  const link = (d.link || "").trim();

  if (!name) {
    return "Todos os documentos precisam ter um título preenchido.";
  }
  if (name.length > DOC_CONSTRAINTS.nameMaxLength) {
    return `O título "${name.slice(0, 30)}..." excede ${DOC_CONSTRAINTS.nameMaxLength} caracteres.`;
  }
  if ((d.desc || "").length > DOC_CONSTRAINTS.descMaxLength) {
    return `A descrição de "${name}" excede ${DOC_CONSTRAINTS.descMaxLength} caracteres.`;
  }
  if ((d.tag || "").length > DOC_CONSTRAINTS.tagMaxLength) {
    return `A etiqueta de "${name}" excede ${DOC_CONSTRAINTS.tagMaxLength} caracteres.`;
  }
  if (!link) {
    return `O documento "${name}" precisa de um link válido (Google Drive, URL ou arquivo oficial).`;
  }
  if (link.startsWith("data:")) {
    return `O documento "${name}" foi anexado do computador. Para ficar visível online em todos os dispositivos, envie o PDF para o Google Drive e cole o link compartilhado.`;
  }
  if (link.length > DOC_CONSTRAINTS.linkMaxLength) {
    return `O link de "${name}" é muito longo (máximo ${DOC_CONSTRAINTS.linkMaxLength} caracteres).`;
  }
  if (d.backupLink && d.backupLink.length > DOC_CONSTRAINTS.backupLinkMaxLength) {
    return `O link de backup de "${name}" excede ${DOC_CONSTRAINTS.backupLinkMaxLength} caracteres.`;
  }
  return null;
}

export async function isAuthorizedAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, "admins", user.uid));
    return snap.exists();
  } catch (error) {
    // Non-admin or denied read
    console.warn("Admin check failed for path:", path, error);
    return false;
  }
}

export function subscribeToTransparencyDocuments(
  onUpdate: (docs: TransparencyDoc[], hasCloudData: boolean) => void,
  onError?: (error: Error) => void
): () => void {
  const path = TRANSPARENCY_DOCS_COLLECTION;
  const q = query(
    collection(db, path),
    orderBy("order", "asc"),
    limit(100)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        onUpdate([], false);
        return;
      }
      const cloudDocs: TransparencyDoc[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const item: TransparencyDoc = {
          id: typeof data.id === "string" && data.id ? data.id : docSnap.id,
          name: typeof data.name === "string" ? data.name : "Documento",
          desc: typeof data.desc === "string" ? data.desc : "",
          tag: typeof data.tag === "string" ? data.tag : "Documento",
          link: typeof data.link === "string" ? data.link : "",
        };
        if (typeof data.backupLink === "string" && data.backupLink) {
          item.backupLink = data.backupLink;
        }
        if (typeof data.isCustom === "boolean") {
          item.isCustom = data.isCustom;
        }
        return item;
      });
      onUpdate(cloudDocs, true);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function saveTransparencyDocumentsToCloud(
  docs: TransparencyDoc[]
): Promise<TransparencyDoc[]> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    throw new Error("AUTH_REQUIRED");
  }

  for (const d of docs) {
    const validationErr = validateDocumentForCloud(d);
    if (validationErr) {
      throw new Error(validationErr);
    }
  }

  const path = TRANSPARENCY_DOCS_COLLECTION;
  try {
    // Fetch current cloud document IDs so removed items are deleted cleanly
    const existingSnap = await getDocs(
      query(collection(db, path), limit(100))
    );
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));

    const batch = writeBatch(db);
    const normalizedDocs: TransparencyDoc[] = [];
    const keptIds = new Set<string>();

    docs.forEach((rawDoc, idx) => {
      let safeId = sanitizeDocumentId(rawDoc.id, idx);
      while (keptIds.has(safeId)) {
        safeId = sanitizeDocumentId(`${safeId}-${idx}`, idx);
      }
      keptIds.add(safeId);

      const cleanName = rawDoc.name.trim().slice(0, DOC_CONSTRAINTS.nameMaxLength);
      const cleanDesc = (rawDoc.desc || "").trim().slice(0, DOC_CONSTRAINTS.descMaxLength);
      const cleanTag = (rawDoc.tag || "Documento").trim().slice(0, DOC_CONSTRAINTS.tagMaxLength);
      const cleanLink = rawDoc.link.trim().slice(0, DOC_CONSTRAINTS.linkMaxLength);
      const cleanBackup = rawDoc.backupLink
        ? rawDoc.backupLink.trim().slice(0, DOC_CONSTRAINTS.backupLinkMaxLength)
        : "";

      const payload: Record<string, unknown> = {
        id: safeId,
        name: cleanName,
        desc: cleanDesc,
        tag: cleanTag,
        link: cleanLink,
        isCustom: Boolean(rawDoc.isCustom),
        order: idx,
        updatedAt: serverTimestamp(),
        updatedBy: currentUser.uid,
      };

      if (cleanBackup) {
        payload.backupLink = cleanBackup;
      }

      batch.set(doc(db, path, safeId), payload);

      normalizedDocs.push({
        id: safeId,
        name: cleanName,
        desc: cleanDesc,
        tag: cleanTag,
        link: cleanLink,
        ...(cleanBackup ? { backupLink: cleanBackup } : {}),
        ...(rawDoc.isCustom ? { isCustom: true } : {}),
      });
    });

    existingIds.forEach((oldId) => {
      if (!keptIds.has(oldId)) {
        batch.delete(doc(db, path, oldId));
      }
    });

    await batch.commit();
    return normalizedDocs;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resetTransparencyDocumentsInCloud(
  defaultDocs: TransparencyDoc[]
): Promise<TransparencyDoc[]> {
  return saveTransparencyDocumentsToCloud(defaultDocs);
}
