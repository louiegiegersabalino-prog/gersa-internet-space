import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const appSource = readFileSync(new URL("../src/App.jsx", import.meta.url), "utf8");
const myFilesSource = readFileSync(new URL("../src/components/MyFiles.jsx", import.meta.url), "utf8");
const dramaSource = readFileSync(new URL("../src/components/DramaCreator.jsx", import.meta.url), "utf8");
const editorSource = readFileSync(new URL("../src/components/DramaProjectEditor.jsx", import.meta.url), "utf8");
const mediaSource = readFileSync(new URL("../src/components/MetaVideoGenerator.jsx", import.meta.url), "utf8");

describe("GERSA chat history reliability", () => {
  it("does not abort AI processing when only the conversation timestamp update fails", () => {
    const start = appSource.indexOf("async function saveChatMessage(");
    const end = appSource.indexOf("\n  async function openConversation(", start);
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);

    const saveBlock = appSource.slice(start, end);
    expect(saveBlock).toContain('from("ai_messages").insert');
    expect(saveBlock).toContain('from("ai_conversations")');
    expect(saveBlock).toContain("if (conversationError)");
    expect(saveBlock).toContain('console.warn("[GERSA CHAT HISTORY]"');
    expect(saveBlock).not.toContain("if (conversationError) throw conversationError");
  });

  it("falls back to text-only history when attachment columns are not migrated yet", () => {
    expect(appSource).toContain("function isMissingChatAttachmentColumns(error)");
    expect(appSource).toContain('error?.code === "42703"');
    expect(appSource).toContain('error?.code === "PGRST204"');
    expect(appSource).toContain("result = await load(LEGACY_CHAT_MESSAGE_SELECT)");
    expect(appSource).toContain("await loadChatMessages(latest.id, userId)");
    expect(appSource).toContain("await loadChatMessages(conversationId, session.user.id)");
  });

  it("ignores stale conversation loads after a newer selection or new chat", () => {
    const start = appSource.indexOf("async function openConversation(conversationId)");
    const end = appSource.indexOf("\n  function startNewConversation()", start);
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);

    const openBlock = appSource.slice(start, end);
    expect(openBlock).toContain("const requestId = ++conversationLoadRequestRef.current");
    expect(openBlock).toContain("if (requestId !== conversationLoadRequestRef.current) return;");
    expect(openBlock).toContain("if (requestId === conversationLoadRequestRef.current)");
    expect(appSource.slice(end, appSource.indexOf("\n  async function submitAuth", end)))
      .toContain("conversationLoadRequestRef.current += 1");
  });
});

describe("GERSA My Files request ordering", () => {
  it("prevents older folder/category requests from overwriting the newest listing", () => {
    const start = myFilesSource.indexOf("const loadItems = useCallback(async () => {");
    const end = myFilesSource.indexOf("\n  function chooseCategory(", start);
    expect(start).toBeGreaterThanOrEqual(0);
    expect(end).toBeGreaterThan(start);

    const loadBlock = myFilesSource.slice(start, end);
    expect(loadBlock).toContain("const requestId = ++loadRequestIdRef.current");
    expect(loadBlock).toContain("if (requestId !== loadRequestIdRef.current || userIdRef.current !== userId) return;");
    expect(loadBlock).toContain("if (requestId === loadRequestIdRef.current && userIdRef.current === userId) setLoading(false)");
    expect(loadBlock).toContain("loadRequestIdRef.current += 1");
  });
});


describe("GERSA My Files account isolation", () => {
  it("binds every storage operation to its initiating account and ignores stale completions", () => {
    expect(myFilesSource).toContain("const userIdRef = useRef(userId)");
    expect(myFilesSource).toContain("userIdRef.current = userId");
    expect(myFilesSource).toContain("if (userIdRef.current !== operationUserId) return;");
    expect(myFilesSource).toContain("if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) setDownloading(\"\")");
    expect(myFilesSource).toContain("setItems([]);");
    expect(myFilesSource).toContain("closePreview();");
  });

  it("keeps private storage paths scoped to the initiating user", () => {
    expect(myFilesSource).toContain("const operationUserId = userId");
    expect(myFilesSource).toContain("const path = [operationUserId, categoryId, currentFolder, item.name]");
    expect(myFilesSource).toContain("operationUserId,\n      categoryId,\n      destinationFolder,");
  });
});


describe("GERSA Drama workspace account isolation", () => {
  it("remounts the Story and Scene workspace when the signed-in account changes", () => {
    expect(appSource).toContain('<DramaCreator key={session.user.id} userId={session.user.id} />');
  });

  it("scopes project lists, project details, and deletion to the authenticated user", () => {
    expect(dramaSource).toContain('.eq("user_id", userId)');
    expect(dramaSource.match(/\.eq\("user_id", userId\)/g)?.length).toBeGreaterThanOrEqual(4);
    expect(dramaSource).toContain('<DramaProjectEditor\n              userId={userId}');
  });

  it("scopes every editor update to the owning user", () => {
    expect(editorSource).toContain('.update(payload).eq("id", editing.id).eq("user_id", userId)');
  });
});


describe("GERSA Media Lab account isolation", () => {
  it("remounts the Media Lab and namespaces local scorecards by signed-in user", () => {
    expect(appSource).toContain('<MetaVideoGenerator key={session.user.id} userId={session.user.id} />');
    expect(mediaSource).toContain('const storageKey = userId ? `${STORAGE_KEY}:${userId}` : `${STORAGE_KEY}:anonymous`');
    expect(mediaSource).toContain('readScores(storageKey)');
    expect(mediaSource).toContain('localStorage.setItem(storageKey, JSON.stringify(next))');
    expect(mediaSource).not.toContain('localStorage.setItem(STORAGE_KEY, JSON.stringify(next))');
  });
});


describe("GERSA My Files preview request isolation", () => {
  it("invalidates previews when another preview starts or the preview closes", () => {
    expect(myFilesSource).toContain("const previewRequestIdRef = useRef(0)");
    expect(myFilesSource).toContain("const previewRequestId = ++previewRequestIdRef.current");
    expect(myFilesSource).toContain("previewRequestIdRef.current += 1");
    expect(myFilesSource).toContain("previewRequestIdRef.current !== previewRequestId");
  });

  it("closes an already-open preview when navigating to another folder or category", () => {
    const start = myFilesSource.indexOf("useEffect(() => {\n    closePreview();\n    setUploading(false);");
    expect(start).toBeGreaterThanOrEqual(0);
    expect(myFilesSource.indexOf("loadItems();", start)).toBeGreaterThan(start);
  });

  it("invalidates pending previews when the account or folder context changes", () => {
    expect(myFilesSource).toContain("previewRequestIdRef.current += 1;\n    closePreview();");
    expect(myFilesSource).toContain("loadRequestIdRef.current += 1;\n      previewRequestIdRef.current += 1;");
  });
});


describe("GERSA My Files folder navigation isolation", () => {
  it("binds each storage completion to the folder and category where it started", () => {
    expect(myFilesSource).toContain("const categoryIdRef = useRef(categoryId)");
    expect(myFilesSource).toContain("const currentFolderRef = useRef(currentFolder)");
    expect(myFilesSource).toContain("function isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)");
    expect(myFilesSource).toContain("else if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder))");
  });

  it("does not refresh an old folder after upload or deletion completes in a different view", () => {
    expect(myFilesSource).toContain("if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) {\n        setNotice(\"Nabura na ang file.\");\n        await loadItems();");
    expect(myFilesSource).toContain("if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) setUploading(false)");
  });
});
