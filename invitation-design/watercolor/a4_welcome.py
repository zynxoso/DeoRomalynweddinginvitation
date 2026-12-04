"""Print and editable sources for the two A4 wraparound welcome designs."""
from io import BytesIO
from pathlib import Path

from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import MSO_AUTO_SIZE, PP_ALIGN
from pptx.util import Pt
from pypdf import PdfReader
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

root = Path(__file__).resolve().parent
path = root / "A4-Welcome-Initials-and-Names.pdf"
w, h = landscape(A4)
pdf = Canvas(str(path), pagesize=(w, h))
pdf.setTitle("Deo & Romalyn | A4 Watercolor Welcome")
pdfmetrics.registerFont(TTFont("Allison", str(root / "Allison.ttf")))
deck = Presentation()
deck.slide_width, deck.slide_height = Pt(w), Pt(h)

# Each edge shows the opposite half of the same motif. Bringing the two
# outer edges together reconstructs the flowers and centered lettering.
art = Image.open(root / "flowers.png").convert("RGB")
art = Image.blend(Image.new("RGB", art.size, "white"), art, .64)
art_h = h * 1.045
art_top = -h * .032
half_width = art_h * art.width / art.height / 2


def lettering(slide, value, y, size, script=False):
    font = "Allison" if script else "Times-Roman"
    pdf.setFillColor(HexColor("#353031"))
    pdf.setFont(font, size)
    width = pdfmetrics.stringWidth(value, font, size) + size * .65
    for seam in (0, w):
        pdf.drawCentredString(seam, h-y, value)
        box = slide.shapes.add_textbox(Pt(seam-width/2), Pt(y-size*1.04),
                                       Pt(width), Pt(size*1.36))
        frame = box.text_frame
        frame.margin_left = frame.margin_right = frame.margin_bottom = frame.margin_top = 0
        frame.auto_size = MSO_AUTO_SIZE.NONE
        frame.word_wrap = False
        paragraph = frame.paragraphs[0]
        paragraph.alignment = PP_ALIGN.CENTER
        run = paragraph.add_run()
        run.text = value
        run.font.name = "Allison" if script else "Times New Roman"
        run.font.size = Pt(size)
        run.font.color.rgb = RGBColor.from_string("353031")


for first, join, second in [("D", "&", "R"), ("Deo", "AND", "Romalyn")]:
    slide = deck.slides.add_slide(deck.slide_layouts[6])
    for x, start in [(0, art.width//2), (w-half_width, 0)]:
        part = art.crop((start, 0, start+art.width//2, art.height))
        pdf.drawImage(ImageReader(part), x, h-art_top-art_h, half_width, art_h)
        image = BytesIO()
        part.save(image, format="PNG")
        image.seek(0)
        slide.shapes.add_picture(image, Pt(x), Pt(art_top), Pt(half_width), Pt(art_h))
    lettering(slide, "Welcome", 89, 84, True)
    lettering(slide, "TO OUR WEDDING", 145, 17)
    lettering(slide, first, 249, 94, True)
    lettering(slide, join, 303, 16)
    lettering(slide, second, 393, 91, True)
    lettering(slide, "DECEMBER 23 2026", 488, 17)
    pdf.showPage()
pdf.save()
deck.save(path.with_suffix(".pptx"))
pages = PdfReader(path).pages
assert len(pages) == 2
assert all(abs(float(p.mediabox.width)-w) < .001 and
           abs(float(p.mediabox.height)-h) < .001 for p in pages)
