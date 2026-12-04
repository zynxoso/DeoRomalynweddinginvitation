"""Create the 5 by 7 inch portrait entourage cards from the website roster."""
from collections import Counter
from io import BytesIO
import json
from pathlib import Path
import subprocess

from pypdf import PdfReader
from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN, MSO_AUTO_SIZE
from pptx.util import Pt
from reportlab.lib.colors import HexColor
from reportlab.lib.units import inch
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas

root = Path(__file__).resolve().parent
rows = json.loads(subprocess.check_output(
    ["node", "--input-type=module", "-e",
     "import {entourage} from './config/entourage.ts'; console.log(JSON.stringify(entourage))"],
    cwd=root.parents[1], encoding="utf-8"))
groups = {group["id"]: group for row in rows for group in row["groups"]}
path = root / "Entourage-and-Principal-Sponsors-5x7.pdf"
w, h = 5 * inch, 7 * inch
pdf = Canvas(str(path), pagesize=(w, h))
pdf.setTitle("Deo & Romalyn | Our Entourage and Principal Sponsors")
pdfmetrics.registerFont(TTFont("Allison", str(root / "Allison.ttf")))
used = []
deck = Presentation()
deck.slide_width, deck.slide_height = Pt(w), Pt(h)
with Image.open(root / "flowers.png") as source:
    flowers = source.convert("RGBA")
    flowers.putalpha(flowers.getchannel("A").point(lambda x: round(x * .31)))
    art = BytesIO()
    flowers.save(art, format="PNG")


def text(value, x, top, size, font="Times-Roman", width=None):
    if width and pdfmetrics.stringWidth(value, font, size) > width:
        raise ValueError(f"Text exceeds its column: {value}")
    pdf.setFillColor(HexColor("#353031"))
    pdf.setFont(font, size)
    pdf.drawCentredString(x, h - top, value)
    box_width = width or min(w - 36, max(160, pdfmetrics.stringWidth(value, font, size) + 65))
    box = slide.shapes.add_textbox(Pt(x - box_width/2), Pt(top-size*1.02),
                                   Pt(box_width), Pt(size*1.4))
    box.name = value
    frame = box.text_frame
    frame.margin_top = frame.margin_bottom = frame.margin_left = frame.margin_right = 0
    frame.word_wrap = False
    frame.auto_size = MSO_AUTO_SIZE.NONE
    para = frame.paragraphs[0]
    para.alignment = PP_ALIGN.CENTER
    run = para.add_run()
    run.text = value.replace("  ·  ", " · ")
    run.font.name = "Allison" if font == "Allison" else "Times New Roman"
    run.font.size = Pt(size)
    run.font.color.rgb = RGBColor.from_string("353031")


def page(title, subtitle="DEO & ROMALYN"):
    global slide
    slide = deck.slides.add_slide(deck.slide_layouts[6])
    art.seek(0)
    slide.shapes.add_picture(art, Pt((w-235)/2), Pt(h-381.5), Pt(235), Pt(352.5))
    pdf.saveState()
    pdf.setFillAlpha(0.31)
    pdf.drawImage(str(root / "flowers.png"), (w - 235) / 2, 29, 235, 352.5)
    pdf.restoreState()
    text(subtitle, w/2, 35, 10)
    text(title, w/2, 92, 47, "Allison", width=w-32)


def members(key):
    used.append(key)
    return groups[key]["members"]


def column(key, x, top, size=15, step=21, width=285):
    text(groups[key]["title"].upper(), x, top, 10, width=width)
    for i, member in enumerate(members(key)):
        line = member["name"]
        if "label" in member:
            line += "  ·  " + member["label"]
        text(line, x, top + 22 + i * step, size, width=width)


left, right = w * .265, w * .735
page("Our Entourage")
column("bride-and-groom", w/2, 128, 16)
column("bride-parents", w/2, 211)
column("groom-parents", w/2, 291)
column("best-man", w/2, 370)
column("maid-of-honor", w/2, 435)
pdf.showPage()

for key in ("ninong", "ninang"):
    page("Principal Sponsors")
    text(groups[key]["title"].upper(), w/2, 125, 11)
    names = members(key)
    step = 307 / (len(names) - 1)
    for i, member in enumerate(names):
        text(member["name"], w/2, 154 + i * step, 14.5, width=w-40)
    pdf.showPage()

page("The Wedding Party")
column("groomsmen", left, 154, size=12.5, step=31, width=155)
column("bridesmaids", right, 154, size=12.5, step=31, width=155)
pdf.showPage()

page("Sponsors & Bearers")
for i, (sponsor, bearer) in enumerate(zip(
        ("candle-sponsors", "veil-sponsors", "cord-sponsors"),
        ("ring-bearer", "coin-bearer", "bible-bearer"))):
    top = 162 + i * 117
    column(sponsor, left, top, size=13.5, width=155)
    column(bearer, right, top, size=13.5, width=155)
pdf.showPage()

page("Flower Girls & Escorts")
column("flower-girls-list", w/2, 134, step=23)
column("flower-girl-escorts-list", w/2, 374, step=23)
pdf.showPage()
pdf.save()
deck.save(path.with_suffix(".pptx"))

if Counter(used) != Counter(groups.keys()):
    raise ValueError("Every role must be represented exactly once.")
pages = PdfReader(path).pages
assert len(pages) == 6
assert all((p.mediabox.width, p.mediabox.height) == (360, 504) for p in pages)
lines = Counter(line.split("  ·  ")[0].strip() for p in pages
                for line in p.extract_text().splitlines())
expected = Counter(m["name"] for g in groups.values() for m in g["members"])
for name, count in expected.items():
    assert lines[name] == count, (name, lines[name], count)
print(f"Verified {len(groups)} role groups and {expected.total()} entries across {len(pages)} pages.")
