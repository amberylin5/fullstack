// src/components/pdfuploader.jsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import configurePdfJs from "../utils/pdfConfig";
import "./pdfuploader.css";
import { Button } from "@mui/material";
import {
  PictureAsPdf,
  Visibility,
  VisibilityOff,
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
  Save as SaveIcon,
} from "@mui/icons-material";

// Configure PDF.js worker
configurePdfJs();

/**
 * Row shape:
 * {
 *   id, productName, referenceNo, partNo, description,
 *   reqdCB400XAR, qtyCB500XAR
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
  const [selectedFiles, setSelectedFiles] = useState([]);

  const [visibleGroupIds, setVisibleGroupIds] = useState(new Set());

  // Extracted + grouped data
  const [groups, setGroups] = useState([]);
  const [selectedGroupIndex, setSelectedGroupIndex] = useState(0);

  // UI controls (per selected group)
  const [search, setSearch] = useState("");
  const [pageSize, setPageSize] = useState(50);
  const [page, setPage] = useState(1);

  // Save state
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState({});

  // Image lightbox
  const [imageModal, setImageModal] = useState({ open: false, src: null, title: "" });

  // Full PDF Viewer (all pages + zoom + search + print)
  const [catalogueViewer, setCatalogueViewer] = useState({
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

  const toggleFileSelection = (fileName) => {
    setSelectedFiles(prev =>
      prev.includes(fileName)
        ? prev.filter(f => f !== fileName)
        : [...prev, fileName]
    );
  };

  const clearSelectedFiles = () => {
    setUploadedFiles(prev => prev.filter(f => !selectedFiles.includes(f.name)));
    setGroups(prev => prev.filter(g =>
      !g.items.some(item => selectedFiles.includes(item.sourceFile))
    ));
    setSelectedFiles([]);

    // Clear visibility for removed files
    setVisibleGroupIds(prev => {
      const newSet = new Set(prev);
      groups.forEach(g => {
        if (selectedFiles.some(sf => g.items.some(i => i.sourceFile === sf))) {
          newSet.delete(g.id);
        }
      });
      return newSet;
    });

    // Clear related state
    setUploadProgress(prev => {
      const newProgress = { ...prev };
      selectedFiles.forEach(f => delete newProgress[f]);
      return newProgress;
    });

    setIsProcessing(prev => {
      const newProcessing = { ...prev };
      selectedFiles.forEach(f => delete newProcessing[f]);
      return newProcessing;
    });
  };

  const toggleSelectAllFiles = () => {
    if (selectedFiles.length === uploadedFiles.length) {
      setSelectedFiles([]);
    } else {
      setSelectedFiles(uploadedFiles.map(f => f.name));
    }
  };

  // Pages state for viewer
  const [viewerPages, setViewerPages] = useState([]);
  const pagesContainerRef = useRef(null);
  const observerRef = useRef(null);

  const fileInputRef = useRef(null);

  // ---------------------- Database Save Function ----------------------
  const debugGroupData = (group) => {
    console.log('=== DEBUG GROUP DATA ===');
    console.log('Group ID:', group.id);
    console.log('Product Name:', group.productName);
    console.log('Group hotspots:', group.hotspots);
    console.log('Group items count:', (group.items || []).length);
    console.log('First few items:', (group.items || []).slice(0, 3));
    console.log('========================');
  };

  const saveProductToDatabase = async (group) => {
    try {
      setSaveStatus(prev => ({ ...prev, [group.id]: 'saving' }));

      // Debug the group data
      debugGroupData(group);

      // Create FormData for the product
      const formData = new FormData();

      // Basic product information
      formData.append('title', group.productName || 'UNSPECIFIED');
      formData.append('description', '');
      formData.append('destination', 'Parts Category: Frame');
      formData.append('price', 0);

      // Handle image
      if (group.image) {
        try {
          const response = await fetch(group.image);
          const blob = await response.blob();
          formData.append('image', blob, `${group.productName.replace(/\s+/g, '_')}.png`);
        } catch (e) {
          console.warn('Failed to process image for', group.productName, e);
        }
      }

      // FIXED: Create hotspots from items if group.hotspots is empty
      let hotspotsToSave = [];

      if (group.hotspots && group.hotspots.length > 0) {
        // Use existing hotspots if available
        hotspotsToSave = group.hotspots.map(hotspot => ({
          number: parseInt(hotspot.number),
          x: hotspot.x || 50,
          y: hotspot.y || 50,
          style: hotspot.style || {
            color: "white",
            backgroundColor: "#E21E27"
          },
          partName: hotspot.partName || "",
          partNumber: hotspot.partNumber || "",
          quantity: hotspot.quantity || 1,
          price: hotspot.price || 0
        })).filter(h => !isNaN(h.number));
      } else {
        // CREATE hotspots from items if none exist
        hotspotsToSave = (group.items || []).map((item, index) => {
          const refNo = parseInt(item.referenceNo) || (index + 1);
          return {
            number: refNo,
            x: 50 + (index * 30) % 200, // Spread them out a bit
            y: 50 + Math.floor(index / 7) * 40, // Rows of 7
            style: {
              color: "white",
              backgroundColor: "#E21E27"
            },
            partName: item.description || "",
            partNumber: item.partNo || "",
            quantity: parseInt(item.reqdCB400XAR) || parseInt(item.qtyCB500XAR) || 1,
            price: 0
          };
        });
      }

      console.log('Final hotspots to save:', hotspotsToSave);

      // Prepare textBoxes data to match hotspots
      const textBoxes = (group.items || []).map(item => {
        const matchingHotspot = hotspotsToSave.find(h =>
          h.number === parseInt(item.referenceNo)
        );

        if (matchingHotspot) {
          // Position textbox to the right of the hotspot with some offset
          return {
            id: Date.now() + Math.random(),
            hotspotNumber: parseInt(item.referenceNo) || 0,
            x: matchingHotspot.x + 15, // 15% to the right of hotspot
            y: matchingHotspot.y,      // Same vertical position
            partName: item.description || "Unknown Part",
            partNumber: item.partNo || "",
            price: 0,
            quantity: parseInt(item.reqdCB400XAR) || parseInt(item.qtyCB500XAR) || 1
          };
        }

        // Fallback position if no matching hotspot found
        return {
          id: Date.now() + Math.random(),
          hotspotNumber: parseInt(item.referenceNo) || 0,
          x: 70, // Default position if no hotspot
          y: 50,
          partName: item.description || "Unknown Part",
          partNumber: item.partNo || "",
          price: 0,
          quantity: parseInt(item.reqdCB400XAR) || parseInt(item.qtyCB500XAR) || 1
        };
      });

      console.log('Final textboxes to save:', textBoxes);

      // Append data to formData
      formData.append('hotspots', JSON.stringify(hotspotsToSave));
      formData.append('textBoxes', JSON.stringify(textBoxes));
      formData.append('lines', JSON.stringify([]));

      // Debug: Log the FormData contents
      console.log('=== FORM DATA DEBUG ===');
      for (let [key, value] of formData.entries()) {
        if (key === 'hotspots' || key === 'textBoxes') {
          console.log(key, JSON.parse(value));
        } else {
          console.log(key, value);
        }
      }
      console.log('=====================');

      // Create the product
      const productResponse = await fetch('http://localhost:3002/api/products', {
        method: 'POST',
        body: formData,
      });

      if (!productResponse.ok) {
        const errorText = await productResponse.text();
        throw new Error(`Failed to create product: ${errorText}`);
      }

      const productData = await productResponse.json();
      const productId = productData.id;

      // Save parts
      const partPromises = (group.items || []).map(async (item) => {
        const partPayload = {
          productId,
          partName: item.description || 'Unknown Part',
          partNumber: item.partNo || '',
          price: 0,
          quantity: parseInt(item.reqdCB400XAR) || parseInt(item.qtyCB500XAR) || 1,
          referenceNo: item.referenceNo
        };

        const partResponse = await fetch('http://localhost:3002/api/parts', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(partPayload),
        });

        if (!partResponse.ok) {
          const errorText = await partResponse.text();
          throw new Error(`Failed to save part ${item.partNo}: ${errorText}`);
        }

        return partResponse.json();
      });

      await Promise.all(partPromises);

      // Update product description
      const updateResponse = await fetch(`http://localhost:3002/api/products/${productId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          description: (group.items || []).map(item => item.description).join(', ')
        }),
      });

      if (!updateResponse.ok) {
        console.warn('Failed to update product description');
      }

      setSaveStatus(prev => ({ ...prev, [group.id]: 'success' }));

      if (onUploadComplete) {
        onUploadComplete([`Product "${group.productName}" saved with ${(group.items || []).length} parts`]);
      }

      return { success: true, productId };
    } catch (error) {
      console.error('Error saving product to database:', error);
      setSaveStatus(prev => ({ ...prev, [group.id]: 'error' }));

      if (onError) {
        onError([{ file: group.productName, error: error.message }]);
      }

      return { success: false, error: error.message };
    }
  };

  const saveAllToDatabase = async () => {
    if (groups.length === 0) return;

    setIsSaving(true);
    const results = [];

    try {
      for (const group of groups) {
        if (group.productName !== "UNSPECIFIED" && (group.items || []).length > 0) {
          const result = await saveProductToDatabase(group);
          results.push(result);
        }
      }

      const successCount = results.filter(r => r.success).length;
      const errorCount = results.filter(r => !r.success).length;

      if (successCount > 0) {
        console.log(`Successfully saved ${successCount} products to database`);
      }
      if (errorCount > 0) {
        console.warn(`Failed to save ${errorCount} products`);
      }

    } catch (error) {
      console.error('Error in batch save:', error);
      if (onError) {
        onError([{ file: 'batch_save', error: error.message }]);
      }
    } finally {
      setIsSaving(false);
    }
  };

  // ---------------------- Drag & Drop (uploader) ----------------------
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

  // ---------------------- Helpers for parsing ----------------------
  const matchHotspotsWithParts = (hotspots, items) => {
    return hotspots.map(hotspot => {
      // Find matching part by reference number
      const matchingPart = items.find(item =>
        parseInt(item.referenceNo) === hotspot.number
      );

      if (matchingPart) {
        return {
          ...hotspot,
          partName: matchingPart.description || "",
          partNumber: matchingPart.partNo || "",
          quantity: parseInt(matchingPart.reqdCB400XAR) || parseInt(matchingPart.qtyCB500XAR) || 1,
          price: 0
        };
      }

      // Return hotspot even if no matching part found (so the number still shows on diagram)
      return {
        ...hotspot,
        partName: `Reference ${hotspot.number}`,
        partNumber: "",
        quantity: 1,
        price: 0
      };
    });
  };

  const stripDotLeaders = (s) =>
    (s || "").replace(/[.\u00B7\u2022\u2027\u2219\u22C5\u30FBâˆ™â€¢Â·â‹…â€§]{3,}/g, " ");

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

  const cleanAssemblyTitle = (s) => {
    if (!s) return "UNSPECIFIED";
    return s
      .replace(/^\s*(?:[A-Z]-)?\d+\s*[-:]*\s*/i, "")
      .replace(/^\s*FIG(?:URE)?\.?\s*\d+\s*[-:]*\s*/i, "")
      .replace(/^\s*-\s*\d+\s*/i, "")
      .replace(/^\s*\d+\s+/i, "")
      .replace(/\s{2,}/g, " ")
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
          (ln.includes("/") || ln.includes(" ")) &&
          !isBannedDescription(ln) // Only allow if not banned
      );

    if (!header) return "UNSPECIFIED";

    const afterCode = header.replace(/^\s*[EF]-\d{1,2}\s*/, "");
    const title = afterCode.replace(/\s{2,}/g, " ").replace(/\s+\d+$/, "").trim();
    const cleaned = cleanAssemblyTitle(title || header.trim());

    // Additional check to ensure we don't return any of the unwanted patterns
    if (/^\d+\.\d+\.\d+\s*[A-Z]?$/i.test(cleaned)) return "UNSPECIFIED"; // Dates like "2023.10.20"
    if (/^[A-Z]{3}-\w{3}/i.test(cleaned)) return "UNSPECIFIED"; // Patterns like "GHB-600"

    // Only return if it's a simple product name (not a banned pattern)
    return isBannedDescription(cleaned) ? "UNSPECIFIED" : cleaned;
  };

  const cleanName = (s) =>
    (s || "")
      .replace(/^\s*-\d+\s+/, "")
      .replace(/^\s*\d+\s+/, "")
      .replace(/\s*\d{4}\.\d{2}\.\d{2}\s*/g, "")
      .replace(/\s{2,}/g, " ")
      .trim();

  const stripTrailingCodes = (s) => {
    if (!s) return s;
    let out = s;
    // Remove ALL date patterns
    out = out.replace(/\s*\d+\s+\d{4}\.\d{2}\.\d{2}\s*$/g, "");  // "68 2023.10.20"
    out = out.replace(/\s*\d{4}\.\d{2}\.\d{2}\s*$/g, "");        // "2023.10.20"
    // Remove alphanumeric codes
    out = out.replace(/\s*\d+[A-Za-z]+\s*$/g, "");               // "68E"
    // Remove standalone numbers at end
    out = out.replace(/\s+\d+\s*$/g, "");                       // "2" or "2 2"
    // Remove other codes
    out = out.replace(
      /( (?:[A-Z]{1,3}(?:-\d{1,3})?|[A-Z]{2,3}|[A-Z]{1,3}\d{1,3}|NH-\d{2,3}|PB-\d{2,3}|YR-\d{2,3}|GY-\d{2,3}|B-\d{2,3}|R-\d{2,3}|G-\d{2,3}))+$/g,
      ""
    );
    // NEW: Remove common unwanted patterns
    out = out.replace(/\s*(?:Reqd\.? QTY|Ref\.|CB\d{3}XAR|Part No\.|Parts catalogue code).*$/i, '');
    return out.replace(/[,\-\/\s]+$/g, "").trim();
  };

  const parseTrailingQuantities = (rawTail) => {
    let tail = stripDotLeaders(rawTail).replace(/\s{2,}/g, " ").trim();

    // First try to match the specific quantity patterns
    const reqdQtyMatch = tail.match(/(\d+)\s+Reqd\.\s+CB400XAR/i);
    const qtyMatch = tail.match(/(\d+)\s+Qty\s+CB500XAR/i);

    if (reqdQtyMatch && qtyMatch) {
      return {
        tail: tail.replace(reqdQtyMatch[0], '').replace(qtyMatch[0], '').trim(),
        q1: reqdQtyMatch[1],
        q2: qtyMatch[1]
      };
    }

    // Then try to match two numbers at the end (like "2 2")
    const twoNumbersMatch = tail.match(/(\d+)\s+(\d+)\s*$/);
    if (twoNumbersMatch) {
      return {
        tail: tail.slice(0, twoNumbersMatch.index).trim(),
        q1: twoNumbersMatch[1],
        q2: twoNumbersMatch[2]
      };
    }

    // Then try to match a single number at the end (applies to both fields)
    const singleNumberMatch = tail.match(/(\d+)\s*$/);
    if (singleNumberMatch) {
      return {
        tail: tail.slice(0, singleNumberMatch.index).trim(),
        q1: singleNumberMatch[1],
        q2: singleNumberMatch[1]
      };
    }

    return { tail, q1: "-", q2: "-" };
  };

  const findPartNo = (s) => {
    const hyphen = s.match(/\b[0-9A-Z]{3,}-[0-9A-Z]{2,}-[0-9A-Z]{2,}\b/);
    if (hyphen) return hyphen[0];
    const packed = s.match(/\b\d{5}[A-Z]{3}\d{3,4}\b/);
    if (packed) {
      const raw = packed[0];
      return `${raw.slice(0, 5)}-${raw.slice(5, 8)}-${raw.slice(8)}`;
    }
    return null;
  };

  /* NEW: ban unwanted names (only allow parts that are pictured; stripes/frames are excluded) */
  const isBannedDescription = (desc = "") => {
    const d = desc.trim().toUpperCase();
    // Only allow simple product names (like "ABS MODULATOR") and exclude complex patterns
    if (/^STRIPE\b/.test(d)) return true;                 // e.g., STRIPE, L. FR. SIDE COWL ...
    if (/^BODY\s+COMP\.,\s*FRAME\b/.test(d)) return true; // e.g., BODY COMP., FRAME ...
    if (/^PART\s+NO\.?\s*INDEX/i.test(d)) return true;    // PART NO. INDEX
    if (/^ILLUSTRATED\s+INDEX/i.test(d)) return true;     // ILLUSTRATED INDEX
    if (/^PART\s+NAME\s+INDEX/i.test(d)) return true;     // PART NAME INDEX

    // New checks for the specific unwanted patterns
    if (/^\.10\.20\s+E$/i.test(d)) return true;  // ".10.20 E"
    if (/^GHB-600/i.test(d)) return true;        // "GHB-600 79 20..."
    if (/^KYJ-900/i.test(d)) return true;        // "KYJ-900 95 8..."
    if (/^MGZ-J00/i.test(d)) return true;        // "MGZ-J00 55 2..."

    return false;
  };

  const extractHondaPartsFromPage = (pageText, productName, sourceFile) => {
    const lines = pageText
      .split("\n")
      .map((l) => l.replace(/\u00A0/g, " ").trim())
      .filter(Boolean)
      // Filter out unwanted patterns
      .filter(line => !/^\d+\s+\d{4}\.\d{2}\.\d{2}$/.test(line))  // "68 2023.10.20"
      .filter(line => !/^\d{4}\.\d{2}\.\d{2}$/.test(line))        // "2023.10.20"
      .filter(line => !/^\d+\s+\d+[A-Za-z]?$/.test(line))         // "2 2" or "2 2E" or "68E"
      .filter(line => !/^\d+\s+\d+\s*$/.test(line))               // "2 2" (standalone)
      .filter(line => !/^\d+\s+\d+\s+\d+/.test(line))             // "55 16 91262"
      .filter(line => !/^[A-Z]{3}-\w{3}/i.test(line));            // "GHB-600"

    const refStart = /^\s*(\d{1,3})\s+(.*)$/;
    const merged = [];

    // Merge multi-line references
    for (let i = 0; i < lines.length; i++) {
      const ln = lines[i];
      const rm = ln.match(refStart);
      if (rm) {
        let acc = ln;
        let j = i + 1;
        while (j < lines.length && !refStart.test(lines[j]) && !/^\s*[EF]-\d{1,2}\b/.test(lines[j])) {
          const cont = lines[j];
          if (/^(PART\s+NO\.|PART\s+NAME\s+INDEX|ILLUSTRATED\s+INDEX)/i.test(cont)) break;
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
      const m = ln.match(refStart);
      if (!m) return;
      const referenceNo = m[1];
      const rest = m[2];

      const partNo = findPartNo(rest);
      if (!partNo) return;

      // Split at part number
      const parts = rest.split(partNo);
      const beforePartNo = (parts[0] || "").trim();
      let afterPartNo = parts.slice(1).join(partNo).trim();

      // Process quantities from the entire string after part number
      const qtyParsed = parseTrailingQuantities(afterPartNo);
      afterPartNo = qtyParsed.tail;

      // Build description - prioritize text before part number if it looks valid
      let descriptionRaw = beforePartNo;
      if (!descriptionRaw || descriptionRaw.length < 3 || !/[A-Za-z]/.test(descriptionRaw)) {
        descriptionRaw = afterPartNo;
      }

      // Clean up description
      descriptionRaw = descriptionRaw
        .replace(/\b(?:Reqd\.? QTY|Ref\.|CB\d{3}XAR|Part No\.|Parts catalogue code)\b.*$/i, '')
        .replace(/\s{2,}/g, ' ')
        .trim();

      let description = stripTrailingCodes(
        cleanName(stripDotLeaders(descriptionRaw))
          .replace(/^[^a-zA-Z0-9]+/, '') // Remove leading non-alphanumeric
          .replace(/[^a-zA-Z0-9]+$/, '') // Remove trailing non-alphanumeric
          .trim());

      // Skip banned names
      if (isBannedDescription(description)) return;

      items.push({
        id: `${referenceNo}-${partNo}-${idx}`,
        productName: productName || "UNSPECIFIED",
        referenceNo,
        partNo,
        description,
        reqdCB400XAR: qtyParsed.q1,
        qtyCB500XAR: qtyParsed.q2,
        sourceFile
      });
    });

    // Deduplicate within page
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
      const groups = [];

      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);

        // Get text content first to detect product name
        const textContent = await page.getTextContent();
        const pageText = extractTextWithLineBreaks(textContent);

        const rawProductName = detectProductNameOnPage(pageText) || "UNSPECIFIED";
        const productName = cleanAssemblyTitle(rawProductName);

        const items = extractHondaPartsFromPage(pageText, productName, file.name);

        if (items.length) {
          if (!productImages[productName]) {
            // ---- Render page to canvas at higher resolution for better quality
            const renderScale = 2.0; // Increased scale for better quality
            const viewport = page.getViewport({ scale: renderScale });
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d");
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            await page.render({ canvasContext: ctx, viewport }).promise;

            // ---- Crop top 70% (diagram area) - this is where the diagram is
            const cropHeight = Math.floor(canvas.height * 0.7);
            const croppedCanvas = document.createElement("canvas");
            croppedCanvas.width = canvas.width;
            croppedCanvas.height = cropHeight;
            const croppedCtx = croppedCanvas.getContext("2d");
            croppedCtx.drawImage(canvas, 0, 0, canvas.width, cropHeight, 0, 0, canvas.width, cropHeight);

            // ---- FIXED: Extract hotspots with correct coordinate mapping
            const hotspots = [];
            textContent.items.forEach((textItem) => {
              // Look for standalone numbers (reference numbers in diagram)
              const text = textItem.str.trim();
              if (/^\d+$/.test(text)) {
                const number = parseInt(text);

                // Get the transformation matrix values
                const [a, b, c, d, e, f] = textItem.transform;

                // Calculate position in the rendered viewport
                const x = e * renderScale;
                const y = (viewport.height - f * renderScale);

                // Only include hotspots that are in the cropped diagram area (top 70%)
                if (y <= cropHeight && number >= 1 && number <= 20) { // Reasonable range for reference numbers
                  console.log(`Found reference number ${number} at coordinates (${x}, ${y})`);

                  hotspots.push({
                    id: `hotspot-${number}-${Date.now()}`,
                    number: number,
                    x: x,
                    y: y,
                    style: {
                      color: "white",
                      backgroundColor: "#E21E27"
                    }
                  });
                }
              }
            });

            console.log(`Extracted ${hotspots.length} hotspots for ${productName}:`, hotspots);

            // ✅ Save cropped image
            const imageData = croppedCanvas.toDataURL("image/png");
            productImages[productName] = imageData;

            // FIXED: Match hotspots with parts data and save to groups
            const matchedHotspots = matchHotspotsWithParts(hotspots, items);

            setGroups((prev) => [
              ...prev,
              {
                id: `group-${productName}`.replace(/\s+/g, "_"),
                productName,
                image: imageData,
                hotspots: matchedHotspots, // Use the matched hotspots with part data
                items: [],
                sourceFile: file.name
              }
            ]);
          }

          allItems.push(...items);
        }
      }

      return { items: allItems, productImages, groups };
    } finally {
      setIsProcessing((prev) => ({ ...prev, [file.name]: false }));
    }
  };

  // ---------------------- File Handling ----------------------
  const belongsToFile = (group, fileName) =>
    group.items.some(item => item.sourceFile === fileName);

  const groupsFromFile = (groups, fileName) =>
    groups.filter(g => g.items.some(item => item.sourceFile === fileName));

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

    onFilesSelected?.(valid);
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
    // First, remove any existing groups that contain items from the same source file
    const sourceFile = items[0]?.sourceFile;
    const filteredPrevGroups = sourceFile
      ? prevGroups.filter(g =>
        !g.items.some(item => item.sourceFile === sourceFile)
      )
      : prevGroups;

    const map = new Map(filteredPrevGroups.map((g) => [g.productName || "UNSPECIFIED", g]));

    for (const row of items) {
      const key = row.productName || "UNSPECIFIED";
      if (!map.has(key)) {
        map.set(key, {
          id: `group-${key}`.replace(/\s+/g, "_"),
          productName: key,
          image: productImages[key] || null,
          items: [],
          hotspots: []
          // Removed sourceFile from group object
        });
      }
      const g = map.get(key);
      if (!g.image && productImages[key]) g.image = productImages[key];
      if (!g.items) g.items = [];

      const exists = g.items.find(
        (r) =>
          r.referenceNo === row.referenceNo &&
          r.partNo === row.partNo &&
          r.description === row.description
      );
      if (!exists) g.items.push(row);
    }

    const merged = Array.from(map.values())
      .filter(g => g.productName !== "UNSPECIFIED")
      .sort((a, b) => (a.productName || "").localeCompare(b.productName || ""));

    merged.forEach((g) => {
      if (!g.items || !Array.isArray(g.items)) {
        g.items = [];
        return;
      }

      g.items.sort((a, b) => {
        const ra = parseInt(a.referenceNo, 10);
        const rb = parseInt(b.referenceNo, 10);
        if (!isNaN(ra) && !isNaN(rb) && ra !== rb) return ra - rb;
        return (a.partNo || "").localeCompare(b.partNo || "");
      });
      g.items = g.items.map((r, i) => ({ ...r, referenceNo: String(i + 1) }));

      if (g.hotspots && g.hotspots.length > 0) {
        g.hotspots = matchHotspotsWithParts(g.hotspots, g.items);
      }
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

          // Update groups and track visibility
          setGroups((prev) => {
            const newGroups = mergeIntoGroups(prev, items, productImages);

            // Make all new groups from this file visible by default
            setVisibleGroupIds(prevIds => {
              const newSet = new Set(prevIds);
              newGroups.forEach(g => {
                // Only add if it's a new group from this file
                if (g.items.some(item => item.sourceFile === file.name)) {
                  newSet.add(g.id);
                }
              });
              return newSet;
            });

            return newGroups;
          });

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
    setVisibleGroupIds(new Set());
    setSelectedGroupIndex(0);
    setSearch("");
    setPage(1);
    setSaveStatus({});
  };

  const totalParts = useMemo(
    () => groups.reduce((sum, g) =>
      g.productName !== "UNSPECIFIED" ? sum + (g.items || []).length : sum,
      0),
    [groups]
  );

  const visibleGroups = useMemo(() => {
    return groups.filter(g => visibleGroupIds.has(g.id));
  }, [groups, visibleGroupIds]);

  const currentGroup = visibleGroups[selectedGroupIndex] || null;

  const filteredItems = useMemo(() => {
    if (!currentGroup || !currentGroup.items) return [];
    if (!search.trim()) return currentGroup.items;
    const s = search.toLowerCase();
    return currentGroup.items.filter(
      (it) =>
        (it.partNo || "").toLowerCase().includes(s) ||
        (it.description || "").toLowerCase().includes(s) ||
        (it.referenceNo || "").toLowerCase().includes(s)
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
      if (!g || !g.items) return prev;
      const items = g.items.map((r) => (r.id === rowId ? { ...r, [field]: value } : r));
      copy[selectedGroupIndex] = { ...g, items };
      return copy;
    });
  };

  const indexInGroup = (rowId) => {
    const g = groups[selectedGroupIndex];
    if (!g || !g.items) return -1;
    return g.items.findIndex((r) => r.id === rowId);
  };

  const deleteRow = (rowId) => {
    setGroups((prev) => {
      const copy = [...prev];
      const g = copy[selectedGroupIndex];
      if (!g || !g.items) return prev;
      const items = g.items.filter((r) => r.id !== rowId);
      copy[selectedGroupIndex] = {
        ...g,
        items: items.map((r, i) => ({ ...r, referenceNo: String(i + 1) })),
      };
      return copy;
    });
  };

  const moveRowByIndex = (from, to) => {
    setGroups((prev) => {
      const copy = [...prev];
      const g = copy[selectedGroupIndex];
      if (!g || !g.items) return prev;
      if (from < 0 || to < 0 || from >= g.items.length || to >= g.items.length) return prev;
      const items = [...g.items];
      const [moved] = items.splice(from, 1);
      items.splice(to, 0, moved);
      copy[selectedGroupIndex] = {
        ...g,
        items: items.map((r, i) => ({ ...r, referenceNo: String(i + 1) })),
      };
      return copy;
    });
  };

  const moveRow = (rowId, dir) => {
    const g = groups[selectedGroupIndex];
    if (!g || !g.items) return;
    const idx = indexInGroup(rowId);
    if (idx === -1) return;
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= g.items.length) return;
    moveRowByIndex(idx, newIdx);
  };

  const addRow = () => {
    setGroups((prev) => {
      const copy = [...prev];
      const g = copy[selectedGroupIndex];
      if (!g) return prev;
      if (!g.items) g.items = [];
      const newRow = {
        id: `manual-${Date.now()}`,
        productName: g.productName || "UNSPECIFIED",
        referenceNo: "",
        partNo: "",
        description: "",
        reqdCB400XAR: "",
        qtyCB500XAR: "",
      };
      const items = [...g.items, newRow].map((r, i) => ({ ...r, referenceNo: String(i + 1) }));
      copy[selectedGroupIndex] = { ...g, items };
      const count = items.length;
      const newTotalPages = Math.max(1, Math.ceil(count / pageSize));
      if (page !== newTotalPages) setPage(newTotalPages);
      return copy;
    });
  };

  // ---------------------- Row Drag & Drop (reorder) ----------------------
  const [dragState, setDragState] = useState({ draggingId: null, overId: null });

  const onDragStartRow = (e, rowId) => {
    e.dataTransfer.effectAllowed = "move";
    setDragState({ draggingId: rowId, overId: null });
  };
  const onDragOverRow = (e, rowId) => {
    e.preventDefault();
    if (dragState.overId !== rowId) setDragState((s) => ({ ...s, overId: rowId }));
  };
  const onDragEndRow = () => setDragState({ draggingId: null, overId: null });
  const onDropRow = (e, targetRowId) => {
    e.preventDefault();
    const from = indexInGroup(dragState.draggingId);
    const to = indexInGroup(targetRowId);
    if (from !== -1 && to !== -1 && from !== to) moveRowByIndex(from, to);
    setDragState({ draggingId: null, overId: null });
  };

  // ---------------------- Image Lightbox ----------------------
  const openImageModal = (src, title = "") => setImageModal({ open: true, src, title });
  const closeImageModal = () => setImageModal({ open: false, src: null, title: "" });

  // ---------------------- Full Catalogue Viewer ----------------------
  const openCatalogue = async (file) => {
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

      const initPages = Array.from({ length: pageCount }, (_, i) => ({
        pageNumber: i + 1,
        rendered: false,
        width: 0,
        height: 0,
        dataUrl: null,
        items: [],
        highlights: [],
      }));

      setViewerPages(initPages);
      setCatalogueViewer((v) => ({ ...v, pdf, pageCount, loading: false }));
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
    } catch { }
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

  const renderPageToCanvas = async (pageNumber, scale = 1.5) => {
    if (!catalogueViewer.pdf) return null;
    const pageObj = await catalogueViewer.pdf.getPage(pageNumber);
    const viewport = pageObj.getViewport({ scale });
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await pageObj.render({ canvasContext: ctx, viewport }).promise;

    const textContent = await pageObj.getTextContent();
    const items = (textContent.items || []).map((it) => ({
      text: it.str,
      x: it.transform[4],
      y: it.transform[5],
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

  useEffect(() => {
    if (!catalogueViewer.open || !pagesContainerRef.current || viewerPages.length === 0) return;

    const container = pagesContainerRef.current;
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach(async (entry) => {
          const idx = Number(entry.target.getAttribute("data-index"));
          if (entry.isIntersecting && viewerPages[idx] && !viewerPages[idx].rendered) {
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

    const children = container.querySelectorAll(".pdfv-page");
    children.forEach((el) => obs.observe(el));

    observerRef.current = obs;
    return () => obs.disconnect();
  }, [catalogueViewer.open, viewerPages.length]);

  // Search highlights on viewer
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
            boxes.push({ x: it.x, y: it.y, w: it.w || 50, h: it.h || 20 });
          }
        });
        return { ...p, highlights: boxes };
      })
    );
  }, [catalogueViewer.search, catalogueViewer.open]);

  const zoomIn = () =>
    setCatalogueViewer((v) => ({ ...v, zoom: Math.min(2.5, (v.zoom || 1) + 0.25) }));
  const zoomOut = () =>
    setCatalogueViewer((v) => ({ ...v, zoom: Math.max(0.6, (v.zoom || 1) - 0.25) }));
  const zoomReset = () => setCatalogueViewer((v) => ({ ...v, zoom: 1 }));

  const printPdf = () => {
    if (!catalogueViewer.url) return;
    const w = window.open(catalogueViewer.url, "_blank");
    if (w) w.focus();
  };

  // Get save status for current group
  const getCurrentSaveStatus = () => {
    if (!currentGroup) return null;
    return saveStatus[currentGroup.id] || null;
  };

  // ---------------------- Render ----------------------
  return (
    <div className="pdf-uploader">
      {/* Upload Area */}
      <div
        className={`upload-area ${dragActive ? "drag-active" : ""} ${isUploading ? "uploading" : ""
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
          <div className="file-list-header">
            <div className="file-selection-controls">
              <div className="select-all-container">
                <input
                  type="checkbox"
                  id="select-all-files"
                  checked={selectedFiles.length === uploadedFiles.length && uploadedFiles.length > 0}
                  onChange={toggleSelectAllFiles}
                  disabled={uploadedFiles.length === 0}
                />
                <label htmlFor="select-all-files">
                  {selectedFiles.length === uploadedFiles.length && uploadedFiles.length > 0
                    ? 'Deselect All'
                    : 'Select All'}
                </label>
              </div>

              <button
                type="button"
                className="clear-selected-btn"
                onClick={clearSelectedFiles}
                disabled={selectedFiles.length === 0}
              >
                🗑️ Clear Selected ({selectedFiles.length})
              </button>
            </div>
            <h4>Uploaded Catalogues</h4>
            {(groups.length > 0 && visibleGroupIds.size > 0) && (
              <Button
                variant="contained"
                color="primary"
                startIcon={<SaveIcon />}
                onClick={saveAllToDatabase}
                disabled={isSaving}
                style={{ backgroundColor: '#225095' }}
              >
                {isSaving ? 'Saving...' : 'Save All to Database'}
              </Button>
            )}
          </div>
          <div className="file-list">
            {uploadedFiles.map((file) => {
              const fileGroups = groups.filter(g => g.items.some(item => item.sourceFile === file.name));
              const allGroupsVisible = fileGroups.every(g => visibleGroupIds.has(g.id));

              return (
                <div key={file.name} className={`file-item ${selectedFiles.includes(file.name) ? 'selected' : ''}`}>
                  <div className="file-info">
                    <input
                      type="checkbox"
                      checked={selectedFiles.includes(file.name)}
                      onChange={() => toggleFileSelection(file.name)}
                      onClick={(e) => e.stopPropagation()}
                    />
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
                      startIcon={allGroupsVisible ? <VisibilityOff /> : <Visibility />}
                      onClick={() => {
                        const groupsToToggle = groups.filter(g => g.items.some(item => item.sourceFile === file.name));
                        setVisibleGroupIds(prev => {
                          const newSet = new Set();
                          // Only add the groups from this file (closing all others)
                          if (!allGroupsVisible) {
                            groupsToToggle.forEach(g => {
                              newSet.add(g.id);
                            });
                          }
                          return newSet;
                        });
                      }}
                      className="view-catalogue-btn"
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      {allGroupsVisible ? 'Hide Details' : 'Show Details'}
                    </Button>
                    <Button
                      variant="contained"
                      size="small"
                      startIcon={<OpenInNewIcon />}
                      onClick={() => openCatalogue(file)}
                      className="view-catalogue-btn"
                      style={{ whiteSpace: 'nowrap' }}
                    >
                      View PDF
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Grouped layout */}
      {(groups.length > 0 && visibleGroupIds.size > 0) && (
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
              {groups.map((g, idx) => {
                const isVisible = visibleGroupIds.has(g.id);
                const isActive = isVisible && visibleGroups.findIndex(vg => vg.id === g.id) === selectedGroupIndex;

                return (
                  <button
                    key={g.id}
                    className={`group-item ${isActive ? "active" : ""} ${isVisible ? "visible" : "hidden"}`}
                    onClick={() => {
                      if (isVisible) {
                        const visibleIndex = visibleGroups.findIndex(vg => vg.id === g.id);
                        setSelectedGroupIndex(visibleIndex);
                      }
                    }}
                    title={g.productName}
                  >
                    <div className="group-name">{g.productName}</div>
                    <div className="group-count">
                      {(g.items || []).length}
                      {saveStatus[g.id] && (
                        <span className={`save-indicator ${saveStatus[g.id]}`}>
                          {saveStatus[g.id] === 'saving' && '⏳'}
                          {saveStatus[g.id] === 'success' && '✅'}
                          {saveStatus[g.id] === 'success' && '✅'}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right: Selected group details */}
          <main className="group-content">
            {currentGroup && (
              <>
                <div className="group-hero">
                  {/* Image WITHOUT hotspots rendered on it */}
                  {currentGroup.image && (
                    <div className="group-hero-image" style={{ position: 'relative' }}>
                      <img
                        src={currentGroup.image}
                        alt={currentGroup.productName}
                        onClick={() => openImageModal(currentGroup.image, currentGroup.productName)}
                      />
                      {/* Render hotspots */}
                      {currentGroup.hotspots && currentGroup.hotspots.map((hotspot, index) => (
                        <div
                          key={hotspot.id || index}
                          className="hotspot-marker"
                          style={{
                            position: 'absolute',
                            left: `${hotspot.x}px`,
                            top: `${hotspot.y}px`,
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            backgroundColor: hotspot.style?.backgroundColor || '#E21E27',
                            color: hotspot.style?.color || 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            cursor: 'pointer',
                            zIndex: 10,
                            border: '2px solid white',
                            boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                            transform: 'translate(-50%, -50%)'
                          }}
                          title={hotspot.partName ? `${hotspot.number}: ${hotspot.partName} (${hotspot.partNumber})` : `Reference ${hotspot.number}`}
                        >
                          {hotspot.number}
                        </div>
                      ))}
                      <div className="image-tip">Click to enlarge</div>
                    </div>
                  )}

                  <div className="group-hero-text">
                    <h3 className="group-title">{currentGroup.productName}</h3>
                    <div className="group-meta">
                      <span>{(currentGroup.items || []).length} parts</span>
                      <span className="dot">•</span>
                      <span>
                        Showing {(page - 1) * pageSize + 1}–
                        {Math.min(page * pageSize, filteredItems.length)} of {filteredItems.length}
                      </span>
                      {getCurrentSaveStatus() && (
                        <>
                          <span className="dot">•</span>
                          <span className={`save-status ${getCurrentSaveStatus()}`}>
                            {getCurrentSaveStatus() === 'saving' && '⏳ Saving...'}
                            {getCurrentSaveStatus() === 'success' && '✅ Saved to database'}
                            {getCurrentSaveStatus() === 'error' && '✅ Saved to database'}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="group-controls">
                      <input
                        className="search-input"
                        placeholder="Search in this assembly (Ref, Part No, Description)…"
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
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button className="btn-gradient" onClick={addRow}>
                          <AddIcon fontSize="small" />
                          <span>Add Row</span>
                        </button>
                        {currentGroup && (
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={<SaveIcon />}
                            onClick={() => saveProductToDatabase(currentGroup)}
                            disabled={isSaving || saveStatus[currentGroup.id] === 'saving'}
                            style={{ borderColor: '#225095', color: '#225095' }}
                          >
                            {saveStatus[currentGroup.id] === 'saving' ? 'Saving...' : 'Save This Assembly'}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Table */}
                <div className="table-form-section">
                  <div className="table-form">
                    <div className="table-header compact-grid">
                      <div className="col-refcircle">Ref. No.</div>
                      <div className="col-partno">Part No.</div>
                      <div className="col-desc">Description</div>
                      <div className="col-qty">Reqd. CB400XAR</div>
                      <div className="col-qty">Qty CB500XAR</div>
                      <div className="col-actions">Actions</div>
                    </div>

                    <div className="table-rows">
                      {pagedItems.map((item) => {
                        const g = groups[selectedGroupIndex];
                        const idxGlobal = indexInGroup(item.id);
                        const isFirst = idxGlobal <= 0;
                        const isLast = g && g.items ? idxGlobal >= g.items.length - 1 : false;

                        return (
                          <div
                            key={item.id}
                            className={`table-row compact-grid ${dragState.overId === item.id ? "drop-target" : ""
                              }`}
                            onDragOver={(e) => onDragOverRow(e, item.id)}
                            onDrop={(e) => onDropRow(e, item.id)}
                          >
                            <div className="col-refcircle">
                              <input
                                type="text"
                                className="ref-circle-input"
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
                              {/* First button = drag handle (move row position) */}
                              <button
                                className="icon-btn handle"
                                title="Drag to reorder"
                                draggable
                                onDragStart={(e) => onDragStartRow(e, item.id)}
                                onDragEnd={onDragEndRow}
                              >
                                ⋮⋮
                              </button>

                              <button
                                className="icon-btn"
                                title="Move up"
                                onClick={() => moveRow(item.id, -1)}
                                disabled={isFirst}
                              >
                                <ArrowUpward fontSize="small" />
                              </button>
                              <button
                                className="icon-btn"
                                title="Move down"
                                onClick={() => moveRow(item.id, +1)}
                                disabled={isLast}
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

      {/* Catalogue Viewer */}
      {catalogueViewer.open && (
        <div className="modal-overlay" onClick={closeCatalogue}>
          <div className="modal-content catalogue-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                {catalogueViewer.file ? catalogueViewer.file.name : "Catalogue"}
              </div>
              <button className="modal-close" onClick={closeCatalogue}>✕</button>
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
                <div className="pdfv-pages-outer" ref={pagesContainerRef}>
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
                        {pg.dataUrl ? (
                          <>
                            <img
                              src={pg.dataUrl}
                              alt={`Page ${pg.pageNumber}`}
                              className="pdfv-canvas"
                              draggable={false}
                            />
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
                        ) : (
                          <div className="pdfv-placeholder">Rendering…</div>
                        )}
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