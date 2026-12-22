using System;
using System.IO;
using System.Collections.Generic;
using System.Windows.Forms;
using Microsoft.Web.WebView2.WinForms;
using System.Threading.Tasks;
partial class Velora{
 Dictionary<WebView2,List<string>> tabArchives=new Dictionary<WebView2,List<string>>();
 bool archiving;
 async Task<string> snapshotHtml(WebView2 v){
 var c=v.CoreWebView2;
 var address=c.Source;
 if(!allowed(address))throw new IOException("Open a website first.");
 var title=System.Net.WebUtility.HtmlEncode(c.DocumentTitle);
 var metrics=json.Deserialize<Dictionary<string,object>>(await c.CallDevToolsProtocolMethodAsync("Page.getLayoutMetrics","{}"));
 var size=(Dictionary<string,object>)metrics["cssContentSize"];
 double width=Convert.ToDouble(size["width"]),height=Convert.ToDouble(size["height"]);
 if(width*height>40000000||height>30000)throw new IOException("Page too large for full capture");
 var opts=new {format="png",captureBeyondViewport=true,clip=new{x=0,y=0,width,height,scale=1}};
 var picture=json.Deserialize<Dictionary<string,object>>(await c.CallDevToolsProtocolMethodAsync("Page.captureScreenshot",json.Serialize(opts)))["data"].ToString();
 var file=json.Deserialize<Dictionary<string,object>>(await c.CallDevToolsProtocolMethodAsync("Page.captureSnapshot","{\"format\":\"mhtml\"}"))["data"].ToString();
 if(address!=c.Source||v!=active)throw new IOException("Page changed during capture");
 return "<h2>"+title+"</h2><a download='page.mhtml' href='data:multipart/related;base64,"+Convert.ToBase64String(System.Text.Encoding.UTF8.GetBytes(file))+"'>دریافت نسخهٔ آرشیوی صفحه با منابع موجود • MHTML</a><img alt='Page' src='data:image/png;base64,"+picture+"'>";
 }
 void writeBook(string path,List<string> pages14){
 using(var output=new StreamWriter(path,false,System.Text.Encoding.UTF8)){
 output.Write("<!doctype html><html lang=fa dir=rtl><meta charset=utf-8><meta name=viewport content='width=device-width,initial-scale=1'><title>Velora Archive</title><style>body{margin:auto;max-width:1440px;background:#131928;color:white;font:16px Tahoma}nav{position:sticky;top:0;background:#222b40;padding:16px;display:flex;gap:15px;overflow:auto}a{color:#9cdafa}img{width:100%;margin-top:20px}section{padding:18px;scroll-margin-top:54px;break-before:page}@media print{nav,a{display:none}}</style><nav>Velora");
 for(int n=1;n<=pages14.Count;n++)output.Write("<a href='#p"+n+"'>"+n+"</a>");
 output.Write("</nav>");
 int i=0;foreach(var s in pages14)output.Write("<section id=p"+(++i)+">"+s+"</section>");
 output.Write("</html>");}
 }
 async Task archivePage(WebView2 v,string op){
 if(archiving)return;
 archiving=true;
 try{
 List<string> pages14;
 if(!tabArchives.TryGetValue(v,out pages14))tabArchives[v]=pages14=new List<string>();
 if(op=="clear")pages14.Clear();
 if(op=="add"||op=="one"){
 if(op=="one")pages14=new List<string>();
 var snap=await snapshotHtml(v);
 long total=snap.Length;foreach(var part in pages14)total+=part.Length;
 if(total>90000000)throw new IOException("Export this collection before adding more pages.");
 pages14.Add(snap);}
 if(op=="save"||op=="one"){
 if(pages14.Count==0)throw new IOException("ابتدا یک مرحله اضافه کنید.");
 using(var dlg=new SaveFileDialog{FileName="Velora-"+DateTime.Now.ToString("yyyyMMdd-HHmmss")+".html",Filter="HTML|*.html"}){
 if(dlg.ShowDialog(this)==DialogResult.OK)writeBook(dlg.FileName,pages14);}
 }else send("archive",pages14.Count);
 }finally{archiving=false;}
 }
}
