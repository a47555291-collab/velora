using System;
using System.IO;
using System.Net;
using System.Text;
using System.Linq;
using System.Windows.Forms;
using System.Collections.Generic;
[assembly:System.Reflection.AssemblyProduct("Velora")]
[assembly:System.Reflection.AssemblyTitle("Velora Browser")]
[assembly:System.Reflection.AssemblyVersion("1.4.0.0")]
partial class Velora{
 public class GroupExport {public string name;public string[] urls;}
 string[] safeLinks(string[] links){return (links??new string[0]).Where(link=>allowed(link)&&new Uri(link).UserInfo=="").Distinct().ToArray();}
 string exportText(string input,bool bookmarks){
 if(!bookmarks)return json.Serialize(json.Deserialize<GroupExport[]>(input).Select(g=>new {name=g.name,urls=safeLinks(g.urls)}).ToArray());
 var text=new StringBuilder("<!DOCTYPE NETSCAPE-Bookmark-file-1>\r\n<META HTTP-EQUIV=\"Content-Type\" CONTENT=\"text/html; charset=UTF-8\">\r\n<TITLE>Velora Bookmarks</TITLE>\r\n<H1>Bookmarks</H1>\r\n<DL><p>\r\n");
 foreach(var url in safeLinks(json.Deserialize<string[]>(input))){
 var encoded=WebUtility.HtmlEncode(url);text.AppendLine("<DT><A HREF=\""+encoded+"\">"+encoded+"</A>");}
 return text.AppendLine("</DL><p>").ToString();
 }
 void saveData(string data,bool bookmarks){
 var result=exportText(data,bookmarks);
 using(var pick=new SaveFileDialog(){FileName=(bookmarks?"Velora-Bookmarks-":"Velora-Sessions-")+DateTime.Now.ToString("yyyyMMdd"),Filter=bookmarks?"Bookmarks|*.html":"JSON|*.json",OverwritePrompt=true,AddExtension=true}){
 if(pick.ShowDialog(this)==DialogResult.OK){File.WriteAllText(pick.FileName,result,new UTF8Encoding(bookmarks));send("exportDone",true);}}}
}