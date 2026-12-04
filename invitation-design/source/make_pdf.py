from pathlib import Path
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
from pypdf import PdfReader

root = Path(__file__).resolve().parents[1]
output = root / 'output'
width, height = 1205 * 72 / 300, 2208 * 72 / 300
pdf = output / 'Deo-Romalyn-Wedding-Invitation-2-Pages.pdf'
c = canvas.Canvas(str(pdf), pagesize=(width, height), pageCompression=1)
c.setTitle('Deo & Romalyn | Wedding Invitation')
c.setAuthor('Deo & Romalyn')
c.setSubject('Wedding invitation and principal sponsors | December 23, 2026')
for filename in ['01-Wedding-Invitation-1205x2208.png', '02-Ninong-at-Ninang-1205x2208.png']:
    c.drawImage(ImageReader(str(output / filename)), 0, 0, width=width, height=height)
    c.showPage()
c.save()
reader = PdfReader(pdf)
assert len(reader.pages) == 2
for page in reader.pages:
    assert abs(float(page.mediabox.width) - width) < .01
    assert abs(float(page.mediabox.height) - height) < .01
print(f'Created and verified {pdf.name}: two pages, 1205 x 2208 pixels each at 300 dpi.')
