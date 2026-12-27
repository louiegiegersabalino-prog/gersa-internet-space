import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft, Download, Eye, FileText, Folder, FolderOpen, Image as ImageIcon,
  LoaderCircle, RefreshCw, Search, Trash2, Upload, Video, X
} from "lucide-react";
import { supabase } from "../lib/supabase";
import { listAllStorageItems } from "../lib/storage-list-all.js";
import "./MyFiles.css";

const BUCKET = "gersa-personal-storage";
const MAX_FILE_SIZE = 50 * 1024 * 1024;

const CATEGORIES = [
  { id: "Images", label: "Images", icon: ImageIcon, accept: "image/jpeg,image/png,image/webp,image/gif" },
  { id: "Documents", label: "Documents", icon: FileText, accept: "application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
  { id: "Videos", label: "Videos", icon: Video, accept: "video/mp4,video/webm" },
  { id: "Folders", label: "Folders", icon: Folder, accept: "image/jpeg,image/png,image/webp,image/gif,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,video/mp4,video/webm" }
];

const ALLOWED_TYPES = new Set(CATEGORIES.flatMap(category => category.accept.split(",")));

function formatBytes(bytes = 0) {
  if (!bytes) return "—";
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function safeFolderName(value) {
  return value.trim()
    .replace(/[\\/]+/g, "-")
    .replace(/[^a-zA-Z0-9 _.-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 60);
}

function safeFileName(value) {
  return value.replace(/[\\/]+/g, "-").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 150) || "file";
}

export default function MyFiles({ userId }) {
  const [categoryId, setCategoryId] = useState("Images");
  const [currentFolder, setCurrentFolder] = useState("");
  const [folderName, setFolderName] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [downloading, setDownloading] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [preview, setPreview] = useState(null);
  const previewUrlRef = useRef(null);
  const previewRequestIdRef = useRef(0);
  const loadRequestIdRef = useRef(0);
  const userIdRef = useRef(userId);
  const categoryIdRef = useRef(categoryId);
  const currentFolderRef = useRef(currentFolder);
  userIdRef.current = userId;
  categoryIdRef.current = categoryId;
  currentFolderRef.current = currentFolder;

  function isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder) {
    return userIdRef.current === operationUserId &&
      categoryIdRef.current === operationCategoryId &&
      currentFolderRef.current === operationFolder;
  }
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const fileInputRef = useRef(null);

  const category = CATEGORIES.find(item => item.id === categoryId) || CATEGORIES[0];
  const isFolderRoot = categoryId === "Folders" && !currentFolder;
  const visibleItems = items
    .filter(item => item.name.replace(/^\d+-/, "").toLowerCase().includes(searchQuery.trim().toLowerCase()))
    .sort((a, b) => {
      if (isFolderRoot || sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "largest") return (b.metadata?.size || 0) - (a.metadata?.size || 0);
      return new Date(b.updated_at || 0) - new Date(a.updated_at || 0);
    });

  useEffect(() => () => {
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
  }, []);

  function closePreview() {
    previewRequestIdRef.current += 1;
    if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
    previewUrlRef.current = null;
    setPreview(null);
  }

  useEffect(() => {
    // A storage request belongs to the account that started it. Clear the old
    // account view immediately when the authenticated user changes.
    loadRequestIdRef.current += 1;
    previewRequestIdRef.current += 1;
    closePreview();
    setItems([]);
    setError("");
    setNotice("");
    setDownloading("");
    setUploading(false);
    setLoading(Boolean(userId));
  }, [userId]);

  async function previewFile(item) {
    const operationUserId = userId;
    if (!operationUserId || userIdRef.current !== operationUserId) return;
    const previewRequestId = ++previewRequestIdRef.current;
    const mimeType = item.metadata?.mimetype || item.metadata?.contentType || "";
    const isPreviewable = mimeType.startsWith("image/") || mimeType.startsWith("video/") || mimeType === "application/pdf";
    if (!isPreviewable) {
      setNotice("Walang built-in preview para sa file na ito. Gamitin ang Download para buksan ito sa iyong device.");
      return;
    }

    const path = [operationUserId, categoryId, currentFolder, item.name].filter(Boolean).join("/");
    setError("");
    setNotice("");
    setDownloading(item.name);
    try {
      const { data, error: downloadError } = await supabase.storage.from(BUCKET).download(path);
      if (userIdRef.current !== operationUserId || previewRequestIdRef.current !== previewRequestId) return;
      if (downloadError || !data) throw new Error(downloadError?.message || "Hindi mabuksan ang file preview.");
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      const url = URL.createObjectURL(data);
      previewUrlRef.current = url;
      setPreview({ item, url, mimeType });
    } catch (previewError) {
      if (userIdRef.current === operationUserId && previewRequestIdRef.current === previewRequestId) setError(previewError.message || "Hindi mabuksan ang file preview.");
    } finally {
      if (userIdRef.current === operationUserId && previewRequestIdRef.current === previewRequestId) setDownloading("");
    }
  }

  const loadItems = useCallback(async () => {
    const requestId = ++loadRequestIdRef.current;
    if (!supabase || !userId) {
      if (requestId === loadRequestIdRef.current) {
        setError("Hindi available ang Supabase connection. Mag-refresh o mag-login muli.");
        setItems([]);
        setLoading(false);
      }
      return;
    }

    setLoading(true);
    setError("");
    try {
      const path = [userId, categoryId, currentFolder].filter(Boolean).join("/");
      const entries = await listAllStorageItems(options =>
        supabase.storage.from(BUCKET).list(path, options)
      );
      if (requestId !== loadRequestIdRef.current || userIdRef.current !== userId) return;
      setItems(isFolderRoot
        ? entries.filter(item => item.id === null || item.metadata === null)
        : entries.filter(item => item.id !== null && item.metadata !== null));
    } catch (loadError) {
      if (requestId !== loadRequestIdRef.current || userIdRef.current !== userId) return;
      setError(loadError.message || "May problema sa connection habang nilo-load ang files. Pakisubukan muli.");
      setItems([]);
    } finally {
      if (requestId === loadRequestIdRef.current && userIdRef.current === userId) setLoading(false);
    }
  }, [categoryId, currentFolder, isFolderRoot, userId]);

  useEffect(() => {
    closePreview();
    setUploading(false);
    setDownloading("");
    setNotice("");
    setError("");
    loadItems();
    return () => {
      // Invalidate pending list and preview requests when the folder/category
      // changes or this component unmounts.
      loadRequestIdRef.current += 1;
      previewRequestIdRef.current += 1;
    };
  }, [loadItems]);

  function chooseCategory(nextCategory) {
    setCategoryId(nextCategory);
    setCurrentFolder("");
    setFolderName("");
    setNotice("");
    setError("");
  }

  async function uploadSelectedFile(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      setError("Lampas sa 50 MB ang file. Hindi ito matatanggap ng GERSA Personal Storage.");
      return;
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Hindi suportado ang file type na ito. Images, PDF/DOC/DOCX at MP4/WEBM lamang muna.");
      return;
    }

    const operationUserId = userId;
    const operationCategoryId = categoryId;
    const operationFolder = currentFolder;
    if (!operationUserId || !isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) return;

    const destinationFolder = operationCategoryId === "Folders"
      ? (operationFolder || safeFolderName(folderName))
      : "";
    if (categoryId === "Folders" && !destinationFolder) {
      setError("Maglagay muna ng pangalan ng folder bago mag-upload.");
      return;
    }

    const path = [
      operationUserId,
      categoryId,
      destinationFolder,
      `${Date.now()}-${safeFileName(file.name)}`
    ].filter(Boolean).join("/");

    setUploading(true);
    setError("");
    setNotice("");
    try {
      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { cacheControl: "3600", contentType: file.type, upsert: false });

      if (userIdRef.current !== operationUserId) return;
      if (uploadError) {
        if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) {
          setError(uploadError.message || "Hindi na-upload ang file. Pakisubukan muli.");
        }
      } else if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) {
        setNotice("Matagumpay na na-upload ang file sa iyong private storage.");
        if (operationCategoryId === "Folders" && !operationFolder) {
          setCurrentFolder(destinationFolder);
          setFolderName("");
        } else {
          await loadItems();
        }
      }
    } catch (uploadError) {
      if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) setError(uploadError.message || "May problema sa connection habang nag-a-upload. Pakisubukan muli.");
    } finally {
      if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) setUploading(false);
    }
  }

  async function downloadFile(item) {
    const operationUserId = userId;
    const operationCategoryId = categoryId;
    const operationFolder = currentFolder;
    if (!operationUserId || !isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) return;
    const path = [operationUserId, operationCategoryId, operationFolder, item.name].filter(Boolean).join("/");
    setError("");
    setNotice("");
    setDownloading(item.name);

    try {
      const { data, error: downloadError } = await supabase.storage
        .from(BUCKET)
        .download(path);

      if (userIdRef.current !== operationUserId) return;
      if (downloadError || !data) {
        if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) setError(downloadError?.message || "Hindi ma-download ang file. Pakisubukan muli.");
        return;
      }

      const objectUrl = URL.createObjectURL(data);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = item.name.replace(/^\d+-/, "") || item.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);

      if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) setNotice("Sinimulan ang pag-download ng file.");
    } catch (downloadError) {
      if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) setError(downloadError.message || "May problema sa connection habang nagda-download. Pakisubukan muli.");
    } finally {
      if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) setDownloading("");
    }
  }

  async function deleteFile(item) {
    const operationUserId = userId;
    const operationCategoryId = categoryId;
    const operationFolder = currentFolder;
    if (!operationUserId || !isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) return;
    const path = [operationUserId, operationCategoryId, operationFolder, item.name].filter(Boolean).join("/");
    if (!window.confirm(`Burahin ang "${item.name}"? Hindi na ito maibabalik mula sa GERSA Storage.`)) return;
    if (!isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) return;

    setError("");
    setNotice("");
    try {
      const { error: deleteError } = await supabase.storage.from(BUCKET).remove([path]);
      if (userIdRef.current !== operationUserId) return;
      if (deleteError) {
        if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) setError(deleteError.message || "Hindi nabura ang file.");
        return;
      }
      if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) {
        setNotice("Nabura na ang file.");
        await loadItems();
      }
    } catch (deleteError) {
      if (isCurrentStorageContext(operationUserId, operationCategoryId, operationFolder)) setError(deleteError.message || "May problema sa connection habang nagbubura ng file. Pakisubukan muli.");
    }
  }

  return (
    <section className="my-files panel">
      <header className="my-files-heading">
        <div>
          <div className="section-kicker">GERSA PERSONAL STORAGE</div>
          <h1>My Files</h1>
          <p>Your private space for images, documents, videos and organized folders.</p>
        </div>
        <button className="my-files-refresh" type="button" onClick={loadItems} disabled={loading || uploading} aria-label="Refresh files">
          <RefreshCw size={16}/> Refresh
        </button>
      </header>

      <div className="my-files-categories" role="tablist" aria-label="Storage categories">
        {CATEGORIES.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={categoryId === id}
            className={categoryId === id ? "my-files-tab active" : "my-files-tab"}
            onClick={() => chooseCategory(id)}
          >
            <Icon size={17}/> {label}
          </button>
        ))}
      </div>

      <div className="my-files-toolbar">
        <div className="my-files-location">
          {currentFolder ? (
            <>
              <button type="button" className="my-files-back" onClick={() => setCurrentFolder("")} aria-label="Back to folders">
                <ArrowLeft size={16}/>
              </button>
              <FolderOpen size={17}/> <span>Folders / {currentFolder}</span>
            </>
          ) : (
            <>
              <FolderOpen size={17}/> <span>{category.label}</span>
            </>
          )}
        </div>

        {categoryId === "Folders" && !currentFolder && (
          <input
            className="my-files-folder-input"
            value={folderName}
            onChange={event => setFolderName(event.target.value)}
            placeholder="Folder name for your upload"
            maxLength={60}
            aria-label="Folder name"
          />
        )}

        <input
          ref={fileInputRef}
          className="my-files-file-input"
          type="file"
          accept={category.accept}
          onChange={uploadSelectedFile}
          disabled={uploading || (categoryId === "Folders" && !currentFolder && !safeFolderName(folderName))}
        />
        <button
          type="button"
          className="my-files-upload"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || (categoryId === "Folders" && !currentFolder && !safeFolderName(folderName))}
        >
          {uploading ? <LoaderCircle className="my-files-spin" size={16}/> : <Upload size={16}/>}
          {uploading ? "Uploading..." : "Upload file"}
        </button>
      </div>

      <p className="my-files-helper">
        Private to your signed-in GERSA account · Maximum 50 MB per file · Supported: JPG, PNG, WEBP, GIF, PDF, DOC, DOCX, MP4 and WEBM.
      </p>

      {error && <div className="my-files-alert error" role="alert">{error}</div>}
      {notice && <div className="my-files-alert success" role="status">{notice}</div>}

      <div className="my-files-library-tools">
        <label className="my-files-search">
          <Search size={16}/>
          <input value={searchQuery} onChange={event => setSearchQuery(event.target.value)} placeholder="Search files and folders..." aria-label="Search files and folders"/>
          {searchQuery && <button type="button" onClick={() => setSearchQuery("")} aria-label="Clear search"><X size={14}/></button>}
        </label>
        <label className="my-files-sort-label">Sort by
          <select value={sortBy} onChange={event => setSortBy(event.target.value)} aria-label="Sort files">
            <option value="newest">Newest</option>
            <option value="name">Name A–Z</option>
            <option value="largest">Largest</option>
          </select>
        </label>
        <span className="my-files-count">{visibleItems.length} {visibleItems.length === 1 ? "item" : "items"}</span>
      </div>

      <div className="my-files-list">
        {loading ? (
          <div className="my-files-empty"><LoaderCircle className="my-files-spin" size={22}/> Loading your files...</div>
        ) : visibleItems.length === 0 ? (
          <div className="my-files-empty">
            {isFolderRoot ? <Folder size={28}/> : <category.icon size={28}/>}
            <b>{isFolderRoot ? "No folders yet" : "No files here yet"}</b>
            <span>
              {searchQuery ? "Walang file o folder na tumugma sa iyong search." : isFolderRoot
                ? "Enter a folder name above and upload a file to create your first folder."
                : "Upload a file to start building your personal library."}
            </span>
          </div>
        ) : (
          visibleItems.map(item => (
            isFolderRoot ? (
              <button
                type="button"
                key={item.name}
                className="my-files-row my-files-folder-row"
                onClick={() => setCurrentFolder(item.name)}
              >
                <span className="my-files-file-icon"><Folder size={19}/></span>
                <span className="my-files-file-info"><b>{item.name}</b><small>Personal folder</small></span>
                <ArrowLeft className="my-files-folder-arrow" size={16}/>
              </button>
            ) : (
              <div className="my-files-row" key={item.name}>
                <span className="my-files-file-icon"><category.icon size={19}/></span>
                <span className="my-files-file-info">
                  <b title={item.name}>{item.name.replace(/^\d+-/, "")}</b>
                  <small>{formatBytes(item.metadata?.size)} · {item.updated_at ? new Date(item.updated_at).toLocaleString() : "Stored in GERSA"}</small>
                </span>
                <div className="my-files-row-actions">
                  <button type="button" onClick={() => previewFile(item)} aria-label={`Preview ${item.name}`} title="Preview file" disabled={downloading === item.name}>
                    {downloading === item.name ? <LoaderCircle className="my-files-spin" size={15}/> : <Eye size={15}/>}
                  </button>
                  <button
                    type="button"
                    className="my-files-download"
                    onClick={() => downloadFile(item)}
                    disabled={downloading === item.name}
                    aria-label={`Download ${item.name}`}
                    title="Download to your device"
                  >
                    {downloading === item.name ? <LoaderCircle className="my-files-spin" size={15}/> : <Download size={15}/>}
                    {downloading === item.name ? "Downloading..." : "Download"}
                  </button>
                  <button type="button" onClick={() => deleteFile(item)} aria-label={`Delete ${item.name}`} title="Delete file"><Trash2 size={16}/></button>
                </div>
              </div>
            )
          ))
        )}
      </div>

      {preview && (
        <div className="my-files-preview-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) closePreview(); }}>
          <section className="my-files-preview" role="dialog" aria-modal="true" aria-labelledby="my-files-preview-title">
            <header>
              <div><b id="my-files-preview-title">{preview.item.name.replace(/^\d+-/, "")}</b><small>{preview.mimeType}</small></div>
              <button type="button" onClick={closePreview} aria-label="Close preview"><X size={19}/></button>
            </header>
            <div className="my-files-preview-content">
              {preview.mimeType.startsWith("image/") ? <img src={preview.url} alt={preview.item.name}/>
                : preview.mimeType.startsWith("video/") ? <video src={preview.url} controls playsInline/>
                : <iframe src={preview.url} title={preview.item.name} sandbox="" />}
            </div>
            <footer><span>Private preview · GERSA Personal Storage</span><button type="button" onClick={() => downloadFile(preview.item)}><Download size={15}/> Download</button></footer>
          </section>
        </div>
      )}
    </section>
  );
}
