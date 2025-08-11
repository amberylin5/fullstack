// src/components/pdfuploader.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import configurePdfJs from "../utils/pdfConfig";
import "./pdfuploader.css";
import { Button } from "@mui/material";
import {
  PictureAsPdf,
  Visibility,
  Delete as DeleteIcon,
  ArrowUpward,
  ArrowDownward,
  Add as AddIcon,
  OpenInNew as OpenInNewIcon,
  Print as PrintIcon,
  ZoomIn,
  ZoomOut,
  RestartAlt,
  Download as DownloadIcon,
  Search as SearchIcon,
} from "@mui/icons-material";

// Configure PDF.js worker
configurePdfJs();

/**
 * Part row shape:
 * {
 *   id, productName, referenceNo, partNo, partName, description,
 *   reqdCB400XAR, qtyCB500XAR
 * }
 *
 * Group shape:
 * {
 *   id, productName, image, items: PartRow[]
 * }
 */

const PdfUploader = ({
  maxFileSize = 50 * 1024 * 1024,
  multiple = true,
  onFilesSelected,
  onUploadComplete,
  onError,
}) => {
  // Upload/progress
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({});
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isProcessing, setIsProcessing] = useState({});

  // Extracted + grouped data
  const [groups, setGroups] = useState([]);
  const [selectedGroupIndex, setSelectedGroupIndex] = useState(0);

  // UI controls (per selected group)
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(50);
  const [page, setPage] = useState(1);

  // Image lightbox
  const [imageModal, setImageModal] = useState({ open: false, src: null, title: "" });

  // Full PDF Viewer (all pages + zoom + search + print)
  const [catalogueViewer, setCatalogueViewer] = useState({
    open: false,
    file: null,
    pdf: null,
    pageCount: 0,
    url: null, // object URL for print/open
    zoom: 1,
    search: "",
    loading: false,
    error: null,
  });

  // Pages state for viewer: { pageNumber, rendered: boolean, width, height, dataUrl, items[] (text items), highlights[] }
  const [viewerPages, setViewerPages] = useState([]);
  const pagesContainerRef = useRef(null);
  const observerRef = useRef(null);

  const fileInputRef = useRef(null);

  // ---------------------- Drag & Drop ----------------------
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") setDragActive(true);
    else if (e.type === "dragleave") setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
    e.target.value = "";
  };

  // ---------------------- Validation ----------------------
  const validateFile = (file) => {
    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      return "Only PDF files are allowed";
    }
    if (file.size > maxFileSize) {
      return `PDF size exceeds ${(maxFileSize / (1024 * 1024)).toFixed(1)}MB limit`;
    }
    return null;
  };

  // ---------------------- Catalogue Parsing ----------------------
  const extractTextWithLineBreaks = (textContent) => {
    if (!textContent.items || textContent.items.length === 0) return "";

    const sorted = textContent.items.sort((a, b) => {
      const yDiff = Math.round(b.transform[5] - a.transform[5]);
      if (yDiff !== 0) return yDiff;
      return a.transform[4] - b.transform[4];
    });

    let out = "";
    let lastY = null;
    let lastX = null;

    const heights = sorted.map((i) => i.height || 10);
    const avgHeight = heights.reduce((a, b) => a + b, 0) / heights.length;
    const lineThreshold = avgHeight * 0.8;

    for (let i = 0; i < sorted.length; i++) {
      const item = sorted[i];
      const y = item.transform[5];
      const x = item.transform[4];

      if (lastY !== null) {
        const yDiff = Math.abs(lastY - y);
        if (yDiff > lineThreshold) {
          out += yDiff > avgHeight * 2 ? "\n\n" : "\n";
        } else if (lastX !== null) {
          const xDiff = x - lastX;
          if (xDiff > 5 && !out.endsWith(" ") && !out.endsWith("\n")) {
            out += " ";
          }
        }
      }

      if (item.str) out += item.str;
      lastY = y;
      lastX = x + (item.width || 0);
    }

    return out
      .replace(/ +/g, " ")
      .replace(/\n +/g, "\n")
      .replace(/ +\n/g, "\n")
      .trim();
  };

  const detectProductNameOnPage = (pageText) => {
    const lines = pageText.split("\n");
    let header =
      lines.find((ln) => /\b[EF]-\d{1,2}\b/.test(ln)) ||
      lines.find(
        (ln) =>
          ln === ln.toUpperCase() &&
          /[A-Z]/.test(ln) &&
          (ln.includes("/") || ln.includes(" "))
      );

    if (!header) return "UNSPECIFIED";

    const afterCode = header.replace(/^\s*[EF]-\d{1,2}\s*/, "");
    const title = afterCode.replace(/\s{2,}/g, " ").replace(/\s+\d+$/, "").trim();
    return title || header.trim();
  };

  const extractHondaPartsFromPage = (pageText, productName) => {
    const lines = pageText
      .split("\n")
      .map((l) => l.replace(/\u00A0/g, " ").trim())
      .filter(Boolean);

    const rowStartRegex =
      /^\s*(\d{1,3})\s+([0-9A-Z]{3,}-[0-9A-Z]{2,}-[0-9A-Z]{2,})\s+(.+)$/;

    const merged = [];
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      const m = ln.match(rowStartRegex);
      if (m) {
        let acc = ln;
        let j = i + 1;
        while (
          j < lines.length &&
          !rowStartRegex.test(lines[j]) &&
          !/^\s*[EF]-\d{1,2}\b/.test(lines[j])
        ) {
          const cont = lines[j];
          if (/^(PART\s+NO\.|PART\s+NAME\s+INDEX|ILLUSTRATED\s+INDEX)/i.test(cont))
            break;
          if (/^[A-Z][A-Z\s/,&.-]{6,}$/.test(cont) && !/\d/.test(cont)) break;
          acc += " " + cont;
          j++;
        }
        merged.push(acc);
        i = j - 1;
      }
    }

    const items = [];
    merged.forEach((ln, idx) => {
      const m = ln.match(rowStartRegex);
      if (!m) return;
      const referenceNo = m[1];
      const partNo = m[2];
      let tail = m[3].trim();

      let partName = tail;
      let reqdGeneric = "";
      const qtyMatch = tail.match(/(?:\s{2,}|\t)([0-9N]{1,3})(?:\s*|\s{2,}.*)?$/);
      if (qtyMatch) {
        reqdGeneric = qtyMatch[1] === "N" ? "" : qtyMatch[1];
        partName = tail.replace(qtyMatch[0], "").trim();
      }

      partName = partName.replace(/\s{2,}/g, " ").replace(/\s+,/g, ",");

      let reqdCB400XAR = "";
      let qtyCB500XAR = "";
      const modelPattern = /(CB[45]00XAR)\s*[:=]?\s*([0-9N]{1,3})/gi;
      let mm;
      while ((mm = modelPattern.exec(ln)) !== null) {
        const model = mm[1].toUpperCase();
        const q = mm[2] === "N" ? "" : mm[2];
        if (model === "CB400XAR") reqdCB400XAR = q;
        if (model === "CB500XAR") qtyCB500XAR = q;
      }
      if (!reqdCB400XAR && reqdGeneric) reqdCB400XAR = reqdGeneric;
      if (!qtyCB500XAR && reqdGeneric) qtyCB500XAR = reqdGeneric;

      items.push({
        id: `${referenceNo}-${partNo}-${idx}`,
        productName: productName || "UNSPECIFIED",
        referenceNo,
        partNo,
        partName,
        description: partName,
        reqdCB400XAR,
        qtyCB500XAR,
      });
    });

    const seen = new Set();
    return items.filter((r) => {
      const key = `${r.referenceNo}::${r.partNo}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };

  const extractFromPdf = async (file) => {
    setIsProcessing((prev) => ({ ...prev, [file.name]: true }));
    try {
      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const productImages = {};
      const allItems = [];

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const textContent = await page.getTextContent();
        const pageText = extractTextWithLineBreaks(textContent);

        const productName = detectProductNameOnPage(pageText) || "UNSPECIFIED";
        const items = extractHondaPartsFromPage(pageText, productName);

        if (items.length) {
          if (!productImages[productName]) {
            const viewport = page.getViewport({ scale: 1.25 });
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: ctx, viewport }).promise;
            productImages[productName] = canvas.toDataURL("image/png");
          }
          allItems.push(...items);
        }
      }

      return { items: allItems, productImages };
    } finally {
      setIsProcessing((prev) => ({ ...prev, [file.name]: false }));
    }
  };

  // ---------------------- File Handling ----------------------
  const handleFiles = async (files) => {
    const list = Array.from(files);
    const valid = [];
    const errs = [];

    list.forEach((f) => {
      const err = validateFile(f);
      if (err) errs.push({ file: f.name, error: err });
      else valid.push(f);
    });

    if (errs.length && onError) onError(errs);
    if (!valid.length) return;

    if (onFilesSelected) onFilesSelected(valid);
    await uploadFiles(valid);
  };

  const simulateFileUpload = (file) =>
    new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 15;
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          setUploadProgress((prev) => ({ ...prev, [file.name]: 100 }));
          resolve();
        } else {
          setUploadProgress((prev) => ({
            ...prev,
            [file.name]: Math.floor(progress),
          }));
        }
      }, 300);
    });

  const mergeIntoGroups = (prevGroups, items, productImages) => {
    const map = new Map(prevGroups.map((g) => [g.productName || "UNSPECIFIED", g]));

    for (const row of items) {
      const key = row.productName || "UNSPECIFIED";
      if (!map.has(key)) {
        map.set(key, {
          id: `group-${key}`.replace(/\s+/g, "_"),
          productName: key,
          image: productImages[key] || null,
          items: [],
        });
      }
      const g = map.get(key);
      if (!g.image && productImages[key]) g.image = productImages[key];

      const exists = g.items.find(
        (r) =>
          r.referenceNo === row.referenceNo &&
          r.partNo === row.partNo &&
          r.partName === row.partName
      );
      if (!exists) g.items.push(row);
    }

    const merged = Array.from(map.values()).sort((a, b) =>
      (a.productName || "").localeCompare(b.productName || "")
    );
    merged.forEach((g) => {
      g.items.sort((a, b) => {
        const ra = parseInt(a.referenceNo, 10);
        const rb = parseInt(b.referenceNo, 10);
        if (!isNaN(ra) && !isNaN(rb) && ra !== rb) return ra - rb;
        return (a.partNo || "").localeCompare(b.partNo || "");
      });
    });

    return merged;
  };

  const uploadFiles = async (files) => {
    setIsUploading(true);
    const newProgress = {};
    for (const f of files) newProgress[f.name] = 0;
    setUploadProgress(newProgress);

    try {
      for (const file of files) {
        await simulateFileUpload(file);
        try {
          const { items, productImages } = await extractFromPdf(file);
          setUploadedFiles((prev) => [...prev, file]);
          setGroups((prev) => mergeIntoGroups(prev, items, productImages));
        } catch (e) {
          console.error("Extraction failed:", e);
          onError?.([{ file: file.name, error: `PDF processing failed: ${e.message}` }]);
        }
      }
      onUploadComplete?.(files);
    } catch (e) {
      onError?.([{ file: "upload", error: e.message }]);
    } finally {
      setIsUploading(false);
    }
  };

  // ---------------------- Editing & Helpers ----------------------
  const openFileDialog = () => fileInputRef.current?.click();

  const clearAll = () => {
    setUploadedFiles([]);
    setUploadProgress({});
    setIsUploading(false);
    setIsProcessing({});
    setGroups([]);
    setSelectedGroupIndex(0);
    setSearch("");
    setPage(1);
  };

  const totalParts = useMemo(
    () => groups.reduce((sum, g) => sum + g.items.length, 0),
    [groups]
  );

  const currentGroup = groups[selectedGroupIndex] || null;

  const filteredItems = useMemo(() => {
    if (!currentGroup) return [];
    if (!search.trim()) return currentGroup.items;
    const s = search.toLowerCase();
    return currentGroup.items.filter(
      (it) =>
        (it.partNo || "").toLowerCase().includes(s) ||
        (it.partName || "").toLowerCase().includes(s) ||
        (it.referenceNo || "").toLowerCase().includes(s) ||
        (it.description || "").toLowerCase().includes(s)
    );
  }, [currentGroup, search]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const pagedItems = filteredItems.slice((page - 1) * pageSize, page * pageSize);

  const changeGroup = (idx) => {
    setSelectedGroupIndex(idx);
    setSearch("");
    setPage(1);
  };

  const updateRow = (rowId, field, value) => {
    setGroups((prev) => {
      const copy = [...prev];
      const g = copy[selectedGroupIndex];
      if (!g) return prev;
      const items = g.items.map((r) => (r.id === rowId ? { ...r, [field]: value } : r));
      copy[selectedGroupIndex] = { ...g, items };
      return copy;
    });
  };

  const deleteRow = (rowId) => {
    setGroups((prev) => {
      const copy = [...prev];
      const g = copy[selectedGroupIndex];
      if (!g) return prev;
      const items = g.items.filter((r) => r.id !== rowId);
      copy[selectedGroupIndex] = { ...g, items };
      return copy;
    });
  };

  const moveRow = (rowId, dir) => {
    setGroups((prev) => {
      const copy = [...prev];
      const g = copy[selectedGroupIndex];
      if (!g) return prev;
      const idx = g.items.findIndex((r) => r.id === rowId);
      if (idx === -1) return prev;
      const newIdx = idx + dir;
      if (newIdx < 0 || newIdx >= g.items.length) return prev;
      const items = [...g.items];
      const [moved] = items.splice(idx, 1);
      items.splice(newIdx, 0, moved);
      copy[selectedGroupIndex] = { ...g, items };
      return copy;
    });
  };

  const addRow = () => {
    setGroups((prev) => {
      const copy = [...prev];
      const g = copy[selectedGroupIndex];
      if (!g) return prev;
      const newRow = {
        id: `manual-${Date.now()}`,
        productName: g.productName || "UNSPECIFIED",
        referenceNo: "",
        partNo: "",
        partName: "",
        description: "",
        reqdCB400XAR: "",
        qtyCB500XAR: "",
      };
      copy[selectedGroupIndex] = { ...g, items: [...g.items, newRow] };
      // jump to last page if needed
      const count = copy[selectedGroupIndex].items.length;
      const newTotalPages = Math.max(1, Math.ceil(count / pageSize));
      if (page !== newTotalPages) setPage(newTotalPages);
      return copy;
    });
  };

  // ---------------------- Image Lightbox ----------------------
  const openImageModal = (src, title = "") => setImageModal({ open: true, src, title });
  const closeImageModal = () => setImageModal({ open: false, src: null, title: "" });

  // ---------------------- Full Catalogue Viewer ----------------------
  const openCatalogue = async (file) => {
    // Reset old viewer state
    if (catalogueViewer.url) URL.revokeObjectURL(catalogueViewer.url);

    setCatalogueViewer({
      open: true,
      file,
      pdf: null,
      pageCount: 0,
      url: URL.createObjectURL(file),
      zoom: 1,
      search: "",
      loading: true,
      error: null,
    });
    setViewerPages([]);

    try {
      const buf = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
      const pageCount = pdf.numPages;

      // Initialize pages (lazy render)
      const initPages = Array.from({ length: pageCount }, (_, i) => ({
        pageNumber: i + 1,
        rendered: false,
        width: 0,
        height: 0,
        dataUrl: null,
        items: [], // text items with positions
        highlights: [],
      }));

      setViewerPages(initPages);
      setCatalogueViewer((v) => ({
        ...v,
        pdf,
        pageCount,
        loading: false,
      }));
    } catch (e) {
      setCatalogueViewer((v) => ({
        ...v,
        loading: false,
        error: e.message || "Failed to open catalogue",
      }));
    }
  };

  const closeCatalogue = () => {
    try {
      if (catalogueViewer.pdf && catalogueViewer.pdf.destroy) catalogueViewer.pdf.destroy();
    } catch {}
    if (catalogueViewer.url) URL.revokeObjectURL(catalogueViewer.url);
    setCatalogueViewer({
      open: false,
      file: null,
      pdf: null,
      pageCount: 0,
      url: null,
      zoom: 1,
      search: "",
      loading: false,
      error: null,
    });
    setViewerPages([]);
    if (observerRef.current) {
      observerRef.current.disconnect();
      observerRef.current = null;
    }
  };

  const renderPageToCanvas = async (pageNumber, scale = 1.25) => {
    if (!catalogueViewer.pdf) return null;
    const pageObj = await catalogueViewer.pdf.getPage(pageNumber);
    const viewport = pageObj.getViewport({ scale });
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await pageObj.render({ canvasContext: ctx, viewport }).promise;

    // Get text items (for search highlights)
    const textContent = await pageObj.getTextContent();
    const items = (textContent.items || []).map((it) => ({
      text: it.str,
      x: it.transform[4], // approx
      y: it.transform[5], // approx
      w: it.width || 50,
      h: it.height || 20,
    }));

    return {
      dataUrl: canvas.toDataURL("image/png"),
      width: viewport.width,
      height: viewport.height,
      items,
    };
  };

  // Lazy-render pages when they enter the viewport
  useEffect(() => {
    if (!catalogueViewer.open || !pagesContainerRef.current || viewerPages.length === 0) return;

    const container = pagesContainerRef.current;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach(async (entry) => {
          const idx = Number(entry.target.getAttribute("data-index"));
          if (entry.isIntersecting && viewerPages[idx] && !viewerPages[idx].rendered) {
            // Render this page
            const pageNumber = idx + 1;
            const result = await renderPageToCanvas(pageNumber, 1.5);
            if (!result) return;
            setViewerPages((prev) => {
              const copy = [...prev];
              copy[idx] = {
                ...copy[idx],
                rendered: true,
                dataUrl: result.dataUrl,
                width: result.width,
                height: result.height,
                items: result.items,
              };
              return copy;
            });
          }
        });
      },
      { root: container, rootMargin: "400px 0px", threshold: 0.01 }
    );

    // Observe page placeholders
    const children = container.querySelectorAll(".pdfv-page");
    children.forEach((el, i) => {
      obs.observe(el);
    });

    observerRef.current = obs;
    return () => obs.disconnect();
  }, [catalogueViewer.open, viewerPages.length]);

  // Search within viewer: compute highlights for all rendered pages
  useEffect(() => {
    if (!catalogueViewer.open) return;
    const term = catalogueViewer.search.trim().toLowerCase();
    setViewerPages((prev) =>
      prev.map((p) => {
        if (!p.rendered || !term) return { ...p, highlights: [] };
        const boxes = [];
        p.items.forEach((it) => {
          if (!it.text) return;
          if (it.text.toLowerCase().includes(term)) {
            boxes.push({
              x: it.x,
              y: it.y,
              w: it.w || 50,
              h: it.h || 20,
            });
          }
        });
        return { ...p, highlights: boxes };
      })
    );
  }, [catalogueViewer.open, catalogueViewer.search]);

  const zoomIn = () =>
    setCatalogueViewer((v) => ({ ...v, zoom: Math.min(2.5, (v.zoom || 1) + 0.25) }));
  const zoomOut = () =>
    setCatalogueViewer((v) => ({ ...v, zoom: Math.max(0.6, (v.zoom || 1) - 0.25) }));
  const zoomReset = () => setCatalogueViewer((v) => ({ ...v, zoom: 1 }));

  const printPdf = () => {
    if (!catalogueViewer.url) return;
    // Open in new tab; user can use browser print for fidelity
    const w = window.open(catalogueViewer.url, "_blank");
    if (w) w.focus();
  };

  // ---------------------- Render ----------------------
  return (
    <div className="pdf-uploader">
      {/* Upload Area */}
      <div
        className={`upload-area ${dragActive ? "drag-active" : ""} ${
          isUploading ? "uploading" : ""
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={openFileDialog}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple={multiple}
          onChange={handleChange}
          accept=".pdf,application/pdf"
          style={{ display: "none" }}
        />
        <div className="upload-content">
          <div className="upload-icon">📄</div>
          <h3>
            {uploadedFiles.length > 0
              ? "Upload more catalogues"
              : "Drop PDF files here or click to browse"}
          </h3>
          <p>Supports: PDF only · Max size {(maxFileSize / (1024 * 1024)).toFixed(1)}MB</p>
        </div>
      </div>

      {/* Upload progress */}
      {Object.keys(uploadProgress).length > 0 && (
        <div className="upload-progress-section">
          {Object.entries(uploadProgress).map(([fileName, progress]) => (
            <div key={fileName} className="progress-item">
              <div className="progress-info">
                <span className="file-name">{fileName}</span>
                <span className="progress-percent">{progress}%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
              {isProcessing[fileName] && (
                <div className="processing-indicator">
                  <span>🔄 Extracting parts…</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* File list */}
      {uploadedFiles.length > 0 && (
        <div className="file-list-container">
          <h4>Uploaded Catalogues</h4>
          <div className="file-list">
            {uploadedFiles.map((file) => (
              <div key={file.name} className="file-item">
                <div className="file-info">
                  <PictureAsPdf className="pdf-icon" />
                  <span className="file-name">{file.name}</span>
                  <span className="file-size">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB
                  </span>
                </div>
                <div className="file-actions">
                  <Button
                    variant="contained"
                    size="small"
                    startIcon={<Visibility />}
                    onClick={() => openCatalogue(file)}
                    className="view-catalogue-btn"
                  >
                    View Catalogue
                  </Button>
                  <a
                    className="btn-ghost"
                    href={URL.createObjectURL(file)}
                    target="_blank"
                    rel="noreferrer"
                    title="Open in new tab"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <OpenInNewIcon fontSize="small" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grouped layout */}
      {groups.length > 0 && (
        <div className="content-layout">
          {/* Left: Product groups */}
          <aside className="group-panel">
            <div className="group-panel-header">
              <div className="title">Assemblies</div>
              <div className="sub">
                {groups.length} groups · {totalParts} parts
              </div>
            </div>
            <div className="group-list">
              {groups.map((g, idx) => (
                <button
                  key={g.id}
                  className={`group-item ${idx === selectedGroupIndex ? "active" : ""}`}
                  onClick={() => {
                    changeGroup(idx);
                  }}
                  title={g.productName}
                >
                  <div className="group-name">{g.productName}</div>
                  <div className="group-count">{g.items.length}</div>
                </button>
              ))}
            </div>
          </aside>

          {/* Right: Selected group details */}
          <main className="group-content">
            {currentGroup && (
              <>
                <div className="group-hero">
                  <div className="group-hero-text">
                    <h3 className="group-title">{currentGroup.productName}</h3>
                    <div className="group-meta">
                      <span>{currentGroup.items.length} parts</span>
                      <span className="dot">•</span>
                      <span>
                        Showing {(page - 1) * pageSize + 1}–
                        {Math.min(page * pageSize, filteredItems.length)} of {filteredItems.length}
                      </span>
                    </div>

                    <div className="group-controls">
                      <input
                        className="search-input"
                        placeholder="Search in this assembly (Ref, Part No, Name)…"
                        value={search}
                        onChange={(e) => {
                          setSearch(e.target.value);
                          setPage(1);
                        }}
                      />
                      <div className="rows-select">
                        <label>Rows:</label>
                        <select
                          value={pageSize}
                          onChange={(e) => {
                            setPageSize(parseInt(e.target.value, 10));
                            setPage(1);
                          }}
                        >
                          {[25, 50, 100].map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        </select>
                      </div>
                      <button className="btn-gradient" onClick={addRow}>
                        <AddIcon fontSize="small" />
                        <span>Add Row</span>
                      </button>
                    </div>
                  </div>

                  {currentGroup.image && (
                    <div className="group-hero-image">
                      <img
                        src={currentGroup.image}
                        alt={currentGroup.productName}
                        onClick={() => openImageModal(currentGroup.image, currentGroup.productName)}
                      />
                      <div className="image-tip">Click to enlarge</div>
                    </div>
                  )}
                </div>

                {/* Table */}
                <div className="table-form-section">
                  <div className="table-form">
                    <div className="table-header compact-grid">
                      <div className="col-number">#</div>
                      <div className="col-ref">Ref. No.</div>
                      <div className="col-partno">Part No.</div>
                      <div className="col-name">Part Name</div>
                      <div className="col-desc">Description</div>
                      <div className="col-qty">Reqd. CB400XAR</div>
                      <div className="col-qty">Qty CB500XAR</div>
                      <div className="col-actions">Actions</div>
                    </div>

                    <div className="table-rows">
                      {pagedItems.map((item, i) => {
                        const absoluteIndex = (page - 1) * pageSize + i;
                        return (
                          <div key={item.id} className="table-row compact-grid">
                            <div className="col-number">
                              <span className="row-number">{absoluteIndex + 1}</span>
                            </div>

                            <div className="col-ref">
                              <input
                                type="text"
                                className="form-input"
                                value={item.referenceNo || ""}
                                onChange={(e) =>
                                  updateRow(item.id, "referenceNo", e.target.value)
                                }
                                placeholder="1"
                              />
                            </div>

                            <div className="col-partno">
                              <input
                                type="text"
                                className="form-input"
                                value={item.partNo || ""}
                                onChange={(e) => updateRow(item.id, "partNo", e.target.value)}
                                placeholder="17500-MLR-J80"
                              />
                            </div>

                            <div className="col-name">
                              <input
                                type="text"
                                className="form-input"
                                value={item.partName || ""}
                                onChange={(e) => updateRow(item.id, "partName", e.target.value)}
                                placeholder="PART NAME"
                              />
                            </div>

                            <div className="col-desc">
                              <input
                                type="text"
                                className="form-input"
                                value={item.description || ""}
                                onChange={(e) =>
                                  updateRow(item.id, "description", e.target.value)
                                }
                                placeholder="Description / Notes"
                              />
                            </div>

                            <div className="col-qty">
                              <input
                                type="text"
                                className="form-input"
                                value={item.reqdCB400XAR || ""}
                                onChange={(e) =>
                                  updateRow(item.id, "reqdCB400XAR", e.target.value)
                                }
                                placeholder="1"
                              />
                            </div>

                            <div className="col-qty">
                              <input
                                type="text"
                                className="form-input"
                                value={item.qtyCB500XAR || ""}
                                onChange={(e) =>
                                  updateRow(item.id, "qtyCB500XAR", e.target.value)
                                }
                                placeholder="1"
                              />
                            </div>

                            <div className="col-actions actions-inline">
                              <button
                                className="icon-btn"
                                title="Move up"
                                onClick={() => moveRow(item.id, -1)}
                                disabled={absoluteIndex === 0}
                              >
                                <ArrowUpward fontSize="small" />
                              </button>
                              <button
                                className="icon-btn"
                                title="Move down"
                                onClick={() => moveRow(item.id, +1)}
                                disabled={
                                  currentGroup && absoluteIndex >= currentGroup.items.length - 1
                                }
                              >
                                <ArrowDownward fontSize="small" />
                              </button>
                              <button
                                className="icon-btn danger"
                                title="Delete row"
                                onClick={() => deleteRow(item.id)}
                              >
                                <DeleteIcon fontSize="small" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Pagination */}
                    <div className="table-footer pager">
                      <div className="pager-left">
                        Page {page} / {totalPages}
                      </div>
                      <div className="pager-right">
                        <button
                          className="btn-ghost"
                          onClick={() => setPage((p) => Math.max(1, p - 1))}
                          disabled={page <= 1}
                        >
                          ‹ Prev
                        </button>
                        <button
                          className="btn-ghost"
                          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                          disabled={page >= totalPages}
                        >
                          Next ›
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </>
            )}
          </main>
        </div>
      )}

      {(uploadedFiles.length > 0 || groups.length > 0) && (
        <button type="button" className="clear-all-btn" onClick={clearAll}>
          🗑️ Clear All
        </button>
      )}

      {/* Image Lightbox */}
      {imageModal.open && (
        <div className="modal-overlay" onClick={closeImageModal}>
          <div className="modal-content image-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{imageModal.title || "Assembly Image"}</div>
              <button className="modal-close" onClick={closeImageModal}>
                ✕
              </button>
            </div>
            <div className="image-modal-body">
              <img src={imageModal.src} alt={imageModal.title || "Assembly"} />
            </div>
          </div>
        </div>
      )}

      {/* Catalogue Viewer – full PDF with all pages, search highlights, zoom, print */}
      {catalogueViewer.open && (
        <div className="modal-overlay" onClick={closeCatalogue}>
          <div className="modal-content catalogue-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                {catalogueViewer.file ? catalogueViewer.file.name : "Catalogue"}
              </div>
              <button className="modal-close" onClick={closeCatalogue}>
                ✕
              </button>
            </div>

            <div className="catalogue-toolbar">
              <div className="toolbar-left">
                <button className="btn-ghost" onClick={zoomOut} title="Zoom out">
                  <ZoomOut fontSize="small" />
                </button>
                <button className="btn-ghost" onClick={zoomIn} title="Zoom in">
                  <ZoomIn fontSize="small" />
                </button>
                <button className="btn-ghost" onClick={zoomReset} title="Reset zoom">
                  <RestartAlt fontSize="small" />
                </button>
              </div>

              <div className="toolbar-center">
                <div className="search-wrap">
                  <SearchIcon fontSize="small" className="search-icon" />
                  <input
                    className="search-field"
                    placeholder="Search in document…"
                    value={catalogueViewer.search}
                    onChange={(e) =>
                      setCatalogueViewer((v) => ({ ...v, search: e.target.value }))
                    }
                  />
                  {catalogueViewer.search && (
                    <button
                      className="btn-ghost clear"
                      onClick={() => setCatalogueViewer((v) => ({ ...v, search: "" }))}
                      title="Clear"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              <div className="toolbar-right">
                <a
                  className="btn-ghost"
                  href={catalogueViewer.url || "#"}
                  target="_blank"
                  rel="noreferrer"
                  title="Open in new tab"
                  onClick={(e) => e.stopPropagation()}
                >
                  <OpenInNewIcon fontSize="small" />
                </a>
                <a
                  className="btn-ghost"
                  href={catalogueViewer.url || "#"}
                  download={catalogueViewer.file?.name || "catalogue.pdf"}
                  title="Download"
                  onClick={(e) => e.stopPropagation()}
                >
                  <DownloadIcon fontSize="small" />
                </a>
                <button className="btn-ghost" onClick={printPdf} title="Print">
                  <PrintIcon fontSize="small" />
                </button>
              </div>
            </div>

            <div className="catalogue-body">
              {catalogueViewer.error && (
                <div className="catalogue-error">⚠️ {catalogueViewer.error}</div>
              )}

              {!catalogueViewer.error && (
                <div
                  className="pdfv-pages-outer"
                  ref={pagesContainerRef}
                >
                  <div
                    className="pdfv-pages-inner"
                    style={{
                      transform: `scale(${catalogueViewer.zoom})`,
                      transformOrigin: "top left",
                    }}
                  >
                    {viewerPages.map((pg, idx) => (
                      <div
                        key={pg.pageNumber}
                        className={`pdfv-page ${pg.rendered ? "" : "loading"}`}
                        data-index={idx}
                        style={{
                          width: pg.width ? `${pg.width}px` : "800px",
                          height: pg.height ? `${pg.height}px` : "1100px",
                        }}
                      >
                        {pg.dataUrl && (
                          <>
                            <img
                              src={pg.dataUrl}
                              alt={`Page ${pg.pageNumber}`}
                              className="pdfv-canvas"
                              draggable={false}
                            />
                            {/* Highlight layer */}
                            {pg.highlights?.map((h, i) => (
                              <div
                                key={i}
                                className="pdfv-highlight"
                                style={{
                                  left: `${h.x}px`,
                                  top: `${h.y}px`,
                                  width: `${h.w}px`,
                                  height: `${h.h}px`,
                                }}
                              />
                            ))}
                          </>
                        )}
                        {!pg.dataUrl && <div className="pdfv-placeholder">Rendering…</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PdfUploader;
