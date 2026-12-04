from pathlib import Path
import json, zipfile, math, subprocess
from reportlab.pdfgen.canvas import Canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF
from reportlab.lib import colors
from pypdf import PdfReader,PdfWriter
from PIL import Image,ImageOps,ImageDraw
root=Path(__file__).resolve().parent
data=json.loads((root/'details.json').read_text())
out=root/'Cards'; out.mkdir(exist_ok=True)
pdfmetrics.registerFont(TTFont('Script',str(root/'Allison.ttf')))
ink=colors.HexColor('#353031')
files=[]
def card(name,w,h,kind):
    f=out/(name+'.pdf')
    c=Canvas(str(f),pagesize=(w*72,h*72))
    c.setTitle('Deo & Romalyn | '+name)
    scale=w/5; H=h*72/scale
    def txt(s,y,size=13,font='Times-Roman',x=180):
        size=min(size,325*size/max(1,pdfmetrics.stringWidth(s,font,size)))
        c.setFillColor(ink);c.setFont(font,size);c.drawCentredString(x,H*(1-y),s)
    def line(x1,x2,y):
        c.setStrokeColor(colors.HexColor('#9C9791'));c.setLineWidth(.5);c.line(x1,H*(1-y),x2,H*(1-y))
    def field(key,x,y,width,height,sz):
        c.acroForm.textfield(name=name+' '+key, x=x*scale,y=(H*(1-y)-height)*scale,width=width*scale,height=height*scale,fontName='Times-Roman',fontSize=sz*scale,borderStyle='underlined',borderWidth=.45*scale,borderColor=colors.HexColor('#bcb6ad'),fillColor=colors.white,textColor=ink,forceBorder=True,fieldFlags='')
    c.saveState();c.scale(scale,scale)
    bw=min(310,H*.58); bh=bw*1.5
    c.saveState();c.setFillAlpha(.64 if kind not in ('sponsors','seating') else .31)
    c.drawImage(str(root/'flowers.png'),(360-bw)/2,H*.91-bh,bw,bh);c.restoreState()
    def script(s,y,n=53):txt(s,y,n,'Script')
    def sign(y):script('Deo  &  Romalyn',y,36)
    def date(y):
        txt('DECEMBER',y,13);txt('WEDNESDAY',y+.066,10,x=83);txt('9:00 AM',y+.066,11,x=277)
        for a,b in [(35,131),(229,325)]:line(a,b,y+.028);line(a,b,y+.088)
        script('23',y+.089,46);txt('2026',y+.14,13)
    def names(y):
        script('Deo',y,78);txt('AND',y+.060,11);script('Romalyn',y+.177,75)
    if kind in ('invite','save','welcome'):
        if kind=='invite':names(.215);txt('Together with our families,',.453);txt('we invite you to celebrate our wedding.',.491);date(.59);txt('Luntiang Oasis Farm and Resort',.823,14);txt('Guimba, Nueva Ecija',.863,12)
        elif kind=='save':script('Save the Date',.14);txt('FOR THE WEDDING OF',.205,11);names(.345);date(.65);txt('Luntiang Oasis Farm and Resort',.89)
        else:script('Welcome',.19,73);txt('TO OUR WEDDING',.26);names(.43);txt('DECEMBER   23   2026',.85,15)
    elif kind=='details':
        script('Details',.22,72);txt('THE CEREMONY',.34);txt(data['ceremony'],.40,22);txt('Wednesday, December 23, 2026 at 9:00 AM',.46)
        txt('DRESS CODE',.59);txt('Formal or semi-formal attire',.65,17);txt('in pastel pink, blue, green, or lavender.',.70);sign(.89)
    elif kind=='reception':
        txt('PLEASE JOIN US FOR OUR',.16,12);script('Reception',.29,70);txt('LUNTIANG OASIS FARM AND RESORT',.54,15);txt(data['address'],.60);txt('December 23, 2026',.69);sign(.88)
    elif kind in ('reply','qr'):
        script('Rsvp',.27,79)
        if kind=='reply':
            txt('KINDLY REPLY',.38);txt('Name',.49,15,x=70);line(94,311,.49)
            for y,s in [(.61,'Accepts with pleasure'),(.68,'Regretfully declines')]:
                c.circle(94,H*(1-y)+4,4,fill=0);txt(s,y,15,x=181)
            txt('Number attending',.79,14,x=145);line(209,260,.79)
        else:
            txt('SCAN TO RSVP',.39);qr=QrCodeWidget('https://deo-romalynweddinginvitation.vercel.app/#rsvp');x,y,r,t=qr.getBounds();side=110
            c.setFillColor(colors.white);c.rect(125,H*.44-55,110,110,stroke=0,fill=1);d=Drawing(side,side,transform=[side/(r-x),0,0,side/(t-y),0,0]);d.add(qr);renderPDF.draw(d,c,125,H*.44-55)
            txt('Send your reply to Deo and Romalyn.',.77,14)
        script('With love, Deo & Romalyn',.92,28)
    elif kind=='program':
        txt('THE WEDDING OF',.09);names(.20);txt('DECEMBER 23, 2026',.46);script('Wedding Program',.56,48)
        for y,a,b in [(.64,'CEREMONY  ·  9:00 AM',data['ceremony']),(.79,'RECEPTION',data['reception'])]:txt(a,y,13);txt(b,y+.047,17)
        txt(data['address'],.855,12);txt('Flower Girl: Charmaine Joy Fronda',.924,12);txt('Escort: Jared Romeo Fronda',.961,12)
    elif kind=='sponsors':
        script('Principal Sponsors',.16,46)
        for x,label,group in [(96,'NINONG','ninong'),(264,'NINANG','ninang')]:
            txt(label,.24,9,x=x)
            for i,n in enumerate(data[group]):txt(n,.305+i*.038,9.1,x=x)
    elif kind=='land':
        script('Deo  &  Romalyn',.24,61);txt('Together with our families, we invite you to our wedding.',.34,11);txt('WEDNESDAY  ·  DECEMBER 23, 2026',.48,13);txt('Ceremony & Reception  ·  9:00 AM ceremony',.58,13);txt(data['reception'],.72,16);txt(data['address'],.79,10);txt('Formal or semi-formal attire in soft pastels',.91,10)
    elif kind=='thanks':
        script('Thank You',.42,64);txt('Thank you for sharing our wedding day with us.',.55);txt('Your love and support mean so much to us.',.63);sign(.86)
    elif kind=='tag':
        c.setStrokeColor(colors.HexColor('#bbb6b0'));c.circle(180,H/2,173);c.circle(180,H-23,5);txt('A SWEET THANK YOU',.23,15);names(.43);txt('DECEMBER 23, 2026',.83)
    elif kind=='menu':
        script('Menu',.19,72)
        for i,label in enumerate(['STARTER','MAIN COURSE','DESSERT']):
            y=.31+i*.19;txt(label,y,13);field(label,64,y+.025,232,23,15)
        sign(.94)
    elif kind=='table':
        script('Table',.34,75);txt('1',.67,100);sign(.90)
    elif kind=='seating':
        script('Our favorite people',.12,38);txt('PLEASE FIND YOUR SEAT',.22,22)
        for i in range(6):
            x=68+(i%3)*112;y=.32+(i//3)*.32;txt('Table '+str(i+1),y,26,'Script',x)
            for j in range(5):field(str(i+1)+' seat '+str(j+1),x-45,y+.02+j*.043,90,12,9)
    c.restoreState();c.showPage();c.save();files.append(f)
for spec in [('01 Invitation',5,7,'invite'),('02 Save the Date',5,7,'save'),('03 Details',4,6,'details'),('04 Reception',4,6,'reception'),('05 RSVP',3.5,5,'reply'),('06 RSVP QR',3.5,5,'qr'),('07 Wedding Program',4,9,'program'),('08 Welcome Sign',18,24,'welcome'),('09 Seating Chart',18,24,'seating'),('10 Table Number',5,7,'table'),('11 Menu',4,8,'menu'),('12 Thank You',7,5,'thanks'),('13 Favor Tag',3,3,'tag'),('14 Invitation A5',210/25.4,148/25.4,'land'),('15 Principal Sponsors A5',210/25.4,148/25.4,'sponsors')]:card(*spec)
pdf=PdfWriter()
for f in files:pdf.append(str(f))
pdf.write(root/'Watercolor-Suite.pdf');pdf.close()
assert len(PdfReader(root/'Watercolor-Suite.pdf').pages)==15
sheet=Image.new('RGB',(1000,math.ceil(len(files)/5)*290),'#e8e4df');draw=ImageDraw.Draw(sheet)
for i,f in enumerate(files):
    subprocess.run(['pdftoppm','-scale-to','245','-singlefile','-png',str(f),str(root/'thumb')],check=True)
    with Image.open(root/'thumb.png') as img:
        img.thumbnail((185,242));x=i%5*200+(200-img.width)//2;y=i//5*290+8;sheet.paste(img,(x,y))
    draw.text((i%5*200+10,i//5*290+257),f.stem,fill='#3d3838')
sheet.save(root/'Preview.jpg',quality=94);(root/'thumb.png').unlink()
with zipfile.ZipFile(root/'Wedding-Templates.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in files+[root/n for n in ['Preview.jpg','Watercolor-Suite.pdf','flowers.png','Allison.ttf','OFL.txt','details.json','build.py']]:z.write(f,f.relative_to(root))
