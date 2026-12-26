import sys
from docx import Document
from docx.shared import Pt,Cm,RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH as A
from docx.oxml.ns import qn
from docx.oxml import OxmlElement as O
import os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','video_style_kit','')
GR='1D5B34';DK='143A25';TI='EEF4EF'
def el(p,t,**k):
    e=O(t)
    for a,v in k.items(): e.set(qn('w:'+a),str(v))
    p.append(e);return e
class D:
    def __init__(s,title,sub,land=False):
        s.d=Document();sec=s.d.sections[0]
        sec.page_width,sec.page_height=(Cm(29.7),Cm(21)) if land else (Cm(21),Cm(29.7))
        for m in('left_margin','right_margin','top_margin','bottom_margin'):setattr(sec,m,Cm(1.8))
        s.w=(29.7 if land else 21)-3.6
        st=s.d.styles['Normal'];st.font.size=Pt(13);r=st.element.get_or_add_rPr()
        f=r.find(qn('w:rFonts'))
        if f is None:f=el(r,'w:rFonts')
        for a in('ascii','hAnsi','cs'):f.set(qn('w:'+a),'Traditional Arabic')
        el(r,'w:lang',val='ar-MA',bidi='ar-MA')
        t=s.table([[title]],[s.w],head=False,fill=GR);c=t.cell(0,0);c.paragraphs[0].clear()
        s.run(c.paragraphs[0],title,24,True,'FFFFFF',True);p=c.add_paragraph();s.fmt(p);s.run(p,sub,13,False,'FFFFFF')
        s.p('')
        fp=sec.footer.paragraphs[0];s.fmt(fp,A.CENTER)
        for typ,x in(('begin',0),(None,'PAGE'),('end',0)):
            r=fp.add_run()
            if typ:el(r._r,'w:fldChar',fldCharType=typ)
            else:
                e=O('w:instrText');e.text=x;r._r.append(e)
    def fmt(s,p,al=None,after=5):
        pr=p._p.get_or_add_pPr()
        if pr.find(qn('w:bidi')) is None:
            b=O('w:bidi');pr.insert_element_before(b,'w:adjustRightInd','w:snapToGrid','w:spacing','w:ind','w:contextualSpacing','w:jc','w:rPr')
        if al is None:
            pass
        else:p.alignment=al
        p.paragraph_format.space_after=Pt(after)
    def run(s,p,t,sz=13,b=False,c=None,h=False):
        import re;t=re.sub(r'(\d)–(\d)',r'\1 إلى \2',t)
        for i,part in enumerate(t.split('**')):
            if not part:continue
            r=p.add_run(part);rp=r._r.get_or_add_rPr();B=b or i%2
            r.font.size=Pt(sz);r.bold=bool(B)
            f=rp.find(qn('w:rFonts'))
            if f is None:f=O('w:rFonts');rp.insert(0,f)
            for a in('ascii','hAnsi','cs'):f.set(qn('w:'+a),'Simplified Arabic' if h else 'Traditional Arabic')
            r.font.cs_bold=bool(B)
            if c:r.font.color.rgb=RGBColor.from_string(c)
            z=rp.find(qn('w:szCs'))
            if z is None:
                z=O('w:szCs');sz0=rp.find(qn('w:sz'));sz0.addnext(z)
            z.set(qn('w:val'),str(int(sz*2)))
            r.font.rtl=True
    def h(s,t):
        p=s.d.add_heading(level=1);s.fmt(p,after=6);p.paragraph_format.space_before=Pt(12);s.run(p,t,17,True,GR,True);p.paragraph_format.keep_with_next=True
    def h2(s,t):
        p=s.d.add_heading(level=2);s.fmt(p,after=3);s.run(p,t,14,True,DK,True);p.paragraph_format.keep_with_next=True
    def p(s,t,**k):
        p=s.d.add_paragraph();s.fmt(p);s.run(p,t,**k);return p
    def l(s,items,mark='•'):
        for i,t in enumerate(items):
            p=s.d.add_paragraph();s.fmt(p,after=3)
            pr=p._p.pPr;ind=O('w:ind');ind.set(qn('w:start'),'400');ind.set(qn('w:hanging'),'400');pr.insert_element_before(ind,'w:contextualSpacing','w:jc','w:rPr')
            s.run(p,(f'{i+1}.' if mark=='1' else mark)+'\u00a0 '+t)
    def table(s,rows,w,head=True,fill=None,sz=12):
        t=s.d.add_table(rows=len(rows),cols=len(rows[0]));t.style='Table Grid';t.autofit=False
        pr=t._tbl.tblPr
        b=O('w:bidiVisual');pr.insert_element_before(b,'w:tblStyleRowBandSize','w:tblStyleColBandSize','w:tblW','w:jc','w:tblCellSpacing','w:tblInd','w:tblBorders','w:shd','w:tblLayout','w:tblCellMar','w:tblLook')
        bd=O('w:tblBorders')
        for e in('top','left','bottom','right','insideH','insideV'):el(bd,'w:'+e,val='single',sz=4,color='C9D6CC')
        pr.insert_element_before(bd,'w:shd','w:tblLayout','w:tblCellMar','w:tblLook')
        k=s.w/sum(w);g=t._tbl.tblGrid.findall(qn('w:gridCol'))
        for i,x in enumerate(w):g[i].set(qn('w:w'),str(int(x*k*567)))
        for i,row in enumerate(rows):
            tp=t.rows[i]._tr.get_or_add_trPr();el(tp,'w:cantSplit')
            if head and i==0:el(tp,'w:tblHeader')
            for j,v in enumerate(row):
                c=t.cell(i,j);c.width=Cm(w[j]*k);f=fill or (DK if head and i==0 else (TI if i%2==0 else None))
                if f:el(c._tc.get_or_add_tcPr(),'w:shd',val='clear',color='auto',fill=f)
                hd=head and i==0
                for n,line in enumerate(str(v).split('\n')):
                    p=c.paragraphs[0] if n==0 else c.add_paragraph()
                    s.fmt(p,after=1);s.run(p,line,sz,hd,'FFFFFF' if hd else None,hd)
        q=s.d.add_paragraph();s.fmt(q,after=2);q.paragraph_format.line_spacing=Pt(8)
        return t
    def img(s,f,w,cap):
        p=s.d.add_paragraph();s.fmt(p,A.CENTER,2);p.add_run().add_picture(f,width=Cm(w));p.paragraph_format.keep_with_next=True
        p=s.d.add_paragraph();s.fmt(p,A.CENTER,8);s.run(p,cap,11,False,'555555')
    def br(s):s.d.add_page_break()
    def save(s,n):
        for x in s.d.element.body.iter(qn('w:sectPr')):
            b=O('w:bidi');g=x.find(qn('w:docGrid'));(g.addprevious(b) if g is not None else x.append(b))
        s.d.save(OUT+n)
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'c1.py')).read());exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'c2.py')).read())
