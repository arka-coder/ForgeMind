"""
ForgeMind AI — Document Service
Handles PDF, DOCX, Excel, images with OCR fallback
"""

import logging
import os
import uuid
from pathlib import Path
from typing import Dict, Any, Optional
import asyncio

logger = logging.getLogger("forgemind.document_service")


class DocumentService:
    """Orchestrates document parsing across multiple formats."""

    def __init__(self, upload_dir: str = "./uploads"):
        self.upload_dir = Path(upload_dir)
        self.upload_dir.mkdir(parents=True, exist_ok=True)

    async def process(self, file_path: str, file_type: str) -> Dict[str, Any]:
        """
        Main entry: detect format and extract text + metadata.
        Returns dict with 'text', 'metadata', 'pages'.
        """
        path = Path(file_path)
        ext = path.suffix.lower()

        try:
            if ext == ".pdf":
                return await self._process_pdf(path)
            elif ext in (".docx", ".doc"):
                return await self._process_docx(path)
            elif ext in (".xlsx", ".xls", ".csv"):
                return await self._process_excel(path)
            elif ext in (".png", ".jpg", ".jpeg", ".tiff", ".bmp"):
                return await self._process_image(path)
            else:
                return await self._process_text(path)
        except Exception as e:
            logger.error(f"Document processing failed for {file_path}: {e}")
            return {"text": "", "metadata": {}, "pages": [], "error": str(e)}

    async def _process_pdf(self, path: Path) -> Dict[str, Any]:
        """Extract text from PDF using PyMuPDF, with PaddleOCR fallback."""
        try:
            import fitz  # PyMuPDF

            doc = fitz.open(str(path))
            pages = []
            full_text = []

            for page_num, page in enumerate(doc, 1):
                text = page.get_text("text")

                # If page has little text, try OCR
                if len(text.strip()) < 50:
                    text = await self._ocr_page(page)

                pages.append({"page": page_num, "text": text})
                full_text.append(text)

            metadata = {
                "title": doc.metadata.get("title", path.stem),
                "author": doc.metadata.get("author", ""),
                "subject": doc.metadata.get("subject", ""),
                "page_count": len(doc),
                "file_size": path.stat().st_size,
            }
            doc.close()

            return {
                "text": "\n\n".join(full_text),
                "metadata": metadata,
                "pages": pages,
            }
        except ImportError:
            logger.warning("PyMuPDF not installed, falling back to text extraction")
            return await self._process_text(path)

    async def _process_docx(self, path: Path) -> Dict[str, Any]:
        """Extract text from DOCX using python-docx."""
        try:
            from docx import Document as DocxDocument

            doc = DocxDocument(str(path))
            paragraphs = [p.text for p in doc.paragraphs if p.text.strip()]
            full_text = "\n".join(paragraphs)

            return {
                "text": full_text,
                "metadata": {"title": path.stem, "paragraph_count": len(paragraphs)},
                "pages": [{"page": 1, "text": full_text}],
            }
        except ImportError:
            return await self._process_text(path)

    async def _process_excel(self, path: Path) -> Dict[str, Any]:
        """Extract data from Excel/CSV as structured text."""
        try:
            import pandas as pd

            ext = path.suffix.lower()
            if ext == ".csv":
                df = pd.read_csv(str(path))
            else:
                df = pd.read_excel(str(path))

            # Convert to readable text
            text_parts = [f"Sheet data from: {path.name}\n"]
            text_parts.append(df.to_string(index=False))

            # Also create a markdown table for first 50 rows
            preview = df.head(50).to_markdown(index=False)

            return {
                "text": "\n".join(text_parts),
                "metadata": {
                    "title": path.stem,
                    "rows": len(df),
                    "columns": list(df.columns),
                },
                "pages": [{"page": 1, "text": preview}],
            }
        except ImportError:
            return await self._process_text(path)

    async def _process_image(self, path: Path) -> Dict[str, Any]:
        """OCR an image file using PaddleOCR."""
        text = await self._ocr_image_path(str(path))
        return {
            "text": text,
            "metadata": {"title": path.stem, "type": "image"},
            "pages": [{"page": 1, "text": text}],
        }

    async def _process_text(self, path: Path) -> Dict[str, Any]:
        """Plain text fallback."""
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
            return {
                "text": text,
                "metadata": {"title": path.stem},
                "pages": [{"page": 1, "text": text}],
            }
        except Exception:
            return {"text": "", "metadata": {}, "pages": []}

    async def _ocr_page(self, page) -> str:
        """OCR a PyMuPDF page object."""
        try:
            import fitz
            pix = page.get_pixmap(dpi=150)
            img_bytes = pix.tobytes("png")
            return await self._ocr_bytes(img_bytes)
        except Exception as e:
            logger.warning(f"Page OCR failed: {e}")
            return ""

    async def _ocr_image_path(self, image_path: str) -> str:
        """OCR an image file."""
        try:
            with open(image_path, "rb") as f:
                return await self._ocr_bytes(f.read())
        except Exception:
            return ""

    async def _ocr_bytes(self, image_bytes: bytes) -> str:
        """Run PaddleOCR on raw bytes."""
        try:
            from paddleocr import PaddleOCR
            import numpy as np
            from PIL import Image
            import io

            img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
            img_array = np.array(img)

            ocr = PaddleOCR(use_angle_cls=True, lang="en", show_log=False)
            result = ocr.ocr(img_array, cls=True)

            if not result or not result[0]:
                return ""

            lines = [item[1][0] for item in result[0] if item[1][0].strip()]
            return "\n".join(lines)
        except ImportError:
            logger.warning("PaddleOCR not installed, OCR skipped")
            return ""
        except Exception as e:
            logger.warning(f"OCR failed: {e}")
            return ""


document_service = DocumentService()
