const fa=opt('locale','فارسی')==='فارسی'
const tr=(a,b)=>fa?b:a
const pageExtras=['Language','Accounts','Calendar','Widget gallery','Looks','Cookies','Passwords','Downloads','Guide','Insights','Creator','Import & export']
const faPages=['ظاهر','پس‌زمینه‌ها','ساعت و قلم','ویجت‌ها','نوار ابزار و تب‌ها','حرکت','جست‌وجو','افزونه‌ها','حریم خصوصی','کنترل سایت‌ها','فایل‌ها و ابزارها','سایت‌های سنجاق‌شده','نشست‌ها','دی‌ان‌اس','افکت جست‌وجو','زبان و خوانایی','حساب‌ها','تقویم','گالری ویجت','سبک‌های آماده','کوکی‌ها','رمزها','دانلودها','راهنما','آمار و گزارش‌ها','سازنده','ورود و خروجی']
pages.push(...pageExtras)
symbols.push(symbols[13],'M16 8A4 4 0 1 1 8 8A4 4 0 1 1 16 8 M4 21A8 7 0 0 1 20 21','M4 5H20V21H4Z M8 3V7 M16 3V7 M4 10H20',symbols[3],symbols[0],symbols[8],paths[6],paths[8],'M12 17V16 M9 9A3 3 0 1 1 12 12V13 M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12')
symbols.push('M4 20V12H8V20Z M10 20V4H14V20Z M16 20V8H20V20Z','M12 2A10 10 0 1 1 11.99 2 M12 11V17 M12 7V8')
let currentID='main',accounts=JSON.parse(ls.accounts||'[{"id":"main","name":"Default","color":"#477bf6"}]'),cookieRows=[],downloads=[]
const desk=s=>cmd('desk',s)
const who=()=>accounts.find(x=>x.id===currentID)||accounts[0]
const nameOf=a=>a.name==='Default'?tr('Main','اصلی'):a.name
const avatarTones=['#377df6','#8059ee','#cf5289','#e77844','#16987b','#108cac','#546688']
function avatarBox(p,a){
 const b=el('span',p,'','velFace');b.style.setProperty('--tone',a.color)
 if(a.pic){const im=el('img',b);im.src=a.pic;im.alt=''}
 else if(a.name==='Default')b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4.6 20c.5-6.8 14.3-6.8 14.8 0"/></svg>'
 else b.textContent=Array.from(a.name.trim())[0]?.toUpperCase()||'V'
 return b
}
function badge(){
 let b=$('userKey'),a=who();b.replaceChildren()
 avatarBox(b,a);let label=el('span',b,nameOf(a),'velName');label.dir='auto'
 b.insertAdjacentHTML('beforeend',svg('M6 9L12 15L18 9'))
 b.title=tr('Manage profiles','مدیریت پروفایل‌ها')+' · '+nameOf(a)
 b.setAttribute('aria-label',b.title)
}
function accountEditor(person){
 let editor=$('profileEditor');editor.replaceChildren();editor.hidden=false
 let draft=person?{...person}:{name:'',color:avatarTones[accounts.length%avatarTones.length],id:'user'+Date.now()}
 let top=el('div',editor,'','velFlex');let face=avatarBox(top,draft)
 let name=inp(top,tr('Profile name','نام پروفایل'),nameOf(draft));name.maxLength=28
 el('small',editor,tr('Google account email · local label only','ایمیل حساب گوگل · فقط برای شناسایی پروفایل روی این دستگاه'))
 let email=inp(editor,'name@gmail.com',draft.email||'','email');email.required=!person||!!draft.email;email.dir='ltr';email.maxLength=254;email.autocomplete='off'
 email.onkeydown=e=>{if(e.key==='Enter')accept()}
 el('small',editor,tr('After switching, open Google to sign in. Editing this address does not switch your Google session.','پس از انتخاب پروفایل، از دکمهٔ حساب گوگل وارد شوید. ویرایش ایمیل، حساب واردشده را تغییر نمی‌دهد.'))
 function update(){draft.name=name.value.trim();let f=document.createDocumentFragment();let x=avatarBox(f,draft);face.replaceWith(x);face=x}
 name.oninput=update
 let file=inp(editor,'','','file');file.accept='image/png,image/jpeg,image/webp';file.hidden=true
 let row=el('div',editor,'','velFlex shades')
 for(let color of avatarTones){let pick=act(row,'',()=>{draft.color=color;update();for(let x of row.children)x.classList.toggle('selected',x===pick)},color);pick.style.backgroundColor=color;pick.classList.toggle('selected',draft.color===color)}
 let links=el('div',editor,'','micro')
 act(links,tr('Choose photo','انتخاب عکس'),()=>file.click())
 act(links,tr('Remove photo','حذف عکس'),()=>{delete draft.pic;update()})
 file.onchange=async()=>{if(!file.files[0])return;try{let bitmap=await createImageBitmap(file.files[0]);let canvas=document.createElement('canvas');canvas.width=canvas.height=192
 let g=canvas.getContext('2d'),n=Math.min(bitmap.width,bitmap.height);g.imageSmoothingQuality='high';g.drawImage(bitmap,(bitmap.width-n)/2,(bitmap.height-n)/2,n,n,0,0,192,192);bitmap.close();draft.pic=canvas.toDataURL('image/jpeg',.9);update()}catch{toast(tr('Try another image','تصویر دیگری انتخاب کنید'))}}
 let foot=el('div',editor,'','micro')
 const accept=()=>{update();if(!draft.name){name.focus();return}
 if(!email.reportValidity())return
 draft.email=email.value.trim()
 let next=person?accounts.map(a=>a.id===draft.id?draft:a):accounts.concat(draft)
 try{ls.accounts=JSON.stringify(next)}catch{toast(tr('Not enough space','فضای ذخیره‌سازی کافی نیست'));return}
 accounts=next;badge();profileUI()
 }
 act(foot,person?tr('Save changes','ذخیرهٔ تغییرات'):tr('Create profile','ساخت پروفایل'),accept).className='primary'
 act(foot,tr('Cancel','انصراف'),()=>{editor.hidden=true})
 name.onkeydown=e=>{if(e.key==='Enter')accept()};name.focus();editor.scrollIntoView({block:'nearest'})
}
function profileUI(){
 let p=$('people');p.replaceChildren();let a=who()
 let card=el('div',p,'','velProfile');card.style.setProperty('--tone',a.color);avatarBox(card,a)
 let text=el('div',card,'','velIdentity');el('small',text,tr('Active profile','پروفایل فعال'));el('b',text,nameOf(a)).dir='auto';if(a.email)el('small',text,a.email,'accountMail').dir='ltr'
 el('span',text,num(items.filter(t=>(t.profile||'main')===a.id).length)+tr(' open tabs',' تب باز'))
 act(card,tr('Customize','شخصی‌سازی'),()=>accountEditor(a))
 let editor=el('div',p);editor.id='profileEditor';editor.hidden=true
 let head=el('div',p,'','velFlex');el('strong',head,tr('Your profiles','پروفایل‌های شما'))
 act(head,tr('＋ New profile','＋ پروفایل جدید'),()=>accountEditor(null)).className='primary'
 for(let person of accounts){let line=el('div',p,'','velLine');avatarBox(line,person)
 let ident=el('div',line,'','velIdentity');let n=el('b',ident,nameOf(person),'label');n.dir='auto'
 if(person.email)el('small',ident,person.email,'accountMail').dir='ltr'
 act(line,tr('Edit','ویرایش'),()=>accountEditor(person))
 if(person.id===currentID)el('span',line,tr('✓ Active','✓ فعال'),'velActive')
 else act(line,tr('Switch','جابه‌جایی'),()=>{show('');desk('switch,'+person.id)})
 }
 el('small',p,tr('Cookies and sign-ins are separate. Settings, saved sites, notes and history are shared.','هر پروفایل کوکی و ورود جدا دارد. تنظیمات، لینک‌های ذخیره‌شده، یادداشت‌ها و سابقه مشترک‌اند.'))
 let r=el('div',p,'','micro')
 act(r,tr('Google account','حساب گوگل'),()=>{show('');cmd('new','https://accounts.google.com/AccountChooser')})
 act(r,'Gmail',()=>{show('');cmd('new','https://mail.google.com/'+(a.email?'mail/u/?authuser='+encodeURIComponent(a.email):''))})
 act(r,tr('Default browser ↗','مرورگر پیش‌فرض ↗'),()=>desk('accounts'))
 el('small',p,tr('Google may require the default browser. That login stays there.','اگر گوگل ورود را نپذیرفت، از مرورگر پیش‌فرض استفاده کنید. آن ورود به ولورا منتقل نمی‌شود.'))
}
function transferSettings(){
 let p=el('div',$('rows'));p.id='transferHub';section(26,tr('Browser data','اطلاعات مرورگر'),p)
 function entry(title,caption,buttonText,fn){let r=el('div',p,'','velLine');let t=el('div',r,'','velIdentity');el('b',t,title);el('small',t,caption);act(r,buttonText,fn)}
 entry(tr('Import from a browser','ورود از مرورگر دیگر'),tr('Choose a local profile and import bookmarks or history.','پروفایل مرورگر را انتخاب و نشانک‌ها یا سابقه را وارد کنید.'),tr('Import','ورود اطلاعات'),()=>show('transfer'))
 entry(tr('Bookmarks','نشانک‌ها'),tr('Standard HTML for other browsers.','فایل HTML قابل استفاده در مرورگرهای دیگر.'),tr('Export HTML','خروجی HTML'),()=>{let links=JSON.parse(ls.saved||'[]');if(!links.length)return toast(tr('No bookmarks yet','نشانکی ذخیره نشده است'));cmd('saveLinks',JSON.stringify(links))})
 entry(tr('Tab groups','گروه‌های تب'),tr('Save named sessions with their URLs.','نام نشست‌ها و نشانی سایت‌های ذخیره‌شده.'),tr('Export JSON','خروجی JSON'),()=>{if(!collections.length)return toast(tr('No saved sessions','نشستی ذخیره نشده است'));cmd('saveGroups',JSON.stringify(collections.map(g=>({name:g.name,urls:g.urls}))))})
 entry(tr('Activity log','گزارش فعالیت'),tr('Filter events, then save CSV without IP addresses.','رویدادها را فیلتر و بدون آی‌پی به‌صورت CSV ذخیره کنید.'),tr('View log','دیدن گزارش'),()=>{$('findPref').value='';prefs('Insights');auditPage=1})
 el('small',p,tr('Exported files are not encrypted. Passwords and cookies are excluded.','فایل‌های خروجی رمزگذاری نمی‌شوند و شامل رمز عبور یا کوکی نیستند.'))
}

function showCookie(){
 let p=$('jarList');p.replaceChildren();let filtered=cookieRows.filter(x=>x.host.toLowerCase().includes($('jarFilter').value.toLowerCase()))
 el('p',p,who().name+' · '+filtered.length+tr(' domains',' دامنه'))
 for(let x of filtered.slice(0,250)){let r=el('div',p,'','entry');let title=el('div',r,'','label');el('b',title,x.host);el('small',title,x.count+tr(' cookies, ',' کوکی، ')+x.session+tr(' session, ',' موقت، ')+x.secure+tr(' secure',' امن'));act(r,tr('Delete','حذف'),()=>desk('cookies,'+x.host))}
}
const mb=x=>x>1048576?(x/1048576).toFixed(1)+' MB':(x/1024).toFixed(1)+' KB'
function showFiles(){
 let p=$('jobs');let needle=$('fileSearch').value.toLowerCase(),order=$('jobSort').selectedIndex,f=$('jobFilter').selectedIndex
 let rows=downloads.filter(j=>j.file.toLowerCase().includes(needle)&&(!f||j.status===['','InProgress','Completed','Interrupted'][f]))
 rows.sort((a,b)=>order===0?b.id-a.id:order===1?a.file.localeCompare(b.file):b.total-a.total)
 let signature=JSON.stringify(rows);if(p.dataset.key===signature)return;p.dataset.key=signature;p.replaceChildren()
 if(!rows.length)el('p',p,tr('No matching downloads in this session.','دانلودی در این نشست پیدا نشد.'))
 for(let j of rows){let row=el('div',p,'','fileRow'),running=j.status==='InProgress'
 el('strong',row,j.file);let progress=el('progress',row);if(j.total>0){progress.max=j.total;progress.value=j.received}
 let status=running?tr('Downloading','در حال دریافت'):j.status==='Completed'?tr('Complete','تمام شد'):j.resume?tr('Paused','متوقف'):j.reason
 el('small',row,[status,mb(j.received)+(j.total>0?' / '+mb(j.total):''),running&&state.fileSpeed!==false?mb(j.speed)+'/s':'',state.fileType?j.mime:'',state.eta&&j.speed&&j.total>j.received?Math.ceil((j.total-j.received)/j.speed)+' s':''].filter(Boolean).join('  ·  '))
 let m=el('div',row,'','micro');let a=(name,action)=>act(m,name,()=>desk('job,'+j.id+','+action))
 if(running)a(tr('Pause','مکث'),'pause');if(j.resume)a(tr('Resume','ادامه'),'resume')
 if(running||j.resume)a(tr('Cancel','لغو'),'cancel');else a(tr('Dismiss','حذف از فهرست'),'dismiss')
 a(tr('Folder','پوشه'),'folder')
 }
}
function fileUI(){
 let p=$('files'),r=el('div',p,'','micro')
 for(let [name,op] of [[tr('Pause all','مکث همه'),'pause'],[tr('Resume all','ادامه همه'),'resume'],[tr('Clear finished','حذف پایان‌یافته‌ها از فهرست'),'dismiss']])act(r,name,()=>desk('job,all,'+op))
 act(r,tr('Choose folder','انتخاب پوشه'),()=>cmd('folder'));act(r,tr('Native downloads','پنل اصلی دانلود'),()=>{show('');cmd('downloads')})
 let filters=el('div',p,'','entry'),search=inp(filters,tr('File name','نام فایل'));search.id='fileSearch';search.oninput=showFiles
 for(let [id,names] of [['jobFilter',fa?['همه','فعال','کامل','متوقف']:['All','Active','Complete','Interrupted']],['jobSort',fa?['جدیدترین','نام','حجم']:['Newest','Name','Size']]]){let e=el('select',filters);e.id=id;names.forEach(n=>e.add(new Option(n)));e.onchange=showFiles}
 el('div',p).id='jobs';setInterval(()=>{if(activePref==='Downloads'&&!$('prefs').hidden)desk('jobs')},1000)
}
const helpFA=['رنگ، شفافیت و قوس پنجره را انتخاب کنید.','از عکس‌های داخلی یا تصویر شخصی برای خانه استفاده کنید.','قلم، اندازه، رنگ و قالب ساعت را تغییر دهید.','ویجت‌های اصلی مثل تایمر و یادداشت را روشن کنید.','چیدمان تب‌ها، بازیابی سایت‌ها و صدا را مدیریت کنید.','شدت حرکت‌ها را تنظیم کنید یا حرکت را کاهش دهید.','موتور جست‌وجو و سبک نتایج گوگل را انتخاب کنید.','ابزار را روشن و سپس با سنجاق به نوار بالا اضافه کنید. افزونهٔ خارجی فقط از پوشه بارگذاری می‌شود.','ذخیرهٔ سابقه، تکمیل فرم و پاک‌سازی داده‌ها را کنترل کنید.','مجوز اجرای اسکریپت، بزرگ‌نمایی و منوی صفحه را تنظیم کنید.','پوشهٔ دانلود، انتقال داده و سابقه را پیدا کنید.','پیوند و نام را وارد و ذخیره کنید. فلش‌ها ترتیب را تغییر می‌دهند.','تب‌های باز را تیک بزنید و به گروه نام بدهید. فقط نشانی ذخیره می‌شود.','پاسخ یک دامنه را استعلام کنید. نگاشت ثابت بعد از بازکردن مجدد اعمال می‌شود.','روی یک افکت کلیک کنید. اگر حرکتی ندیدید، کاهش حرکت را خاموش کنید.','زبان رابط و اندازهٔ قلم را انتخاب کنید. محتوای سایت‌ها ترجمه نمی‌شود.','هر رنگ یک پروفایل محلی با ورودهای جداست. کلیک روی تب، پروفایل همان تب را فعال می‌کند.','با فلش‌ها ماه را عوض کنید. با انتخاب روز یادداشت محلی بنویسید.','کارت‌ها را فعال کنید. در حالت فشرده عنوان کارت کوتاه می‌شود.','با یک کلیک پالت خانه و افکت جست‌وجو را با هم عوض کنید.','فقط شمار کوکی‌ها را ببینید. حذف کوکی ممکن است شما را از سایت خارج کند.','ذخیرهٔ رمز توسط موتور مرورگر را کنترل کنید. هیچ رمز خامی در این پنل نمایش داده نمی‌شود.','دانلودهای همین اجرای برنامه را مدیریت کنید. ادامهٔ دریافت به پشتیبانی سرور بستگی دارد.','برای بازکردن هر بخش روی عنوانش کلیک کنید.']
const helpEN=['Choose tint, opacity and corners.','Pick a photo or upload your own.','Set the clock font, color and format.','Enable timers, notes and progress cards.','Arrange tabs and manage audio.','Change animation intensity or reduce motion.','Choose your search engine and results style.','Enable a tool, then pin it. External extensions require an unpacked folder.','Manage history and form preferences.','Control JavaScript, zoom and page menus.','Find import and file actions.','Enter a name and URL. Arrows reorder sites.','Select tabs and save a named URL group.','Look up a host. Overrides apply after restarting.','Click to preview. Disable Reduce motion first.','Interface language does not translate sites.','Each profile has separate logins. Selecting a tab activates its profile.','Use arrows to browse months and select a day to write a note.','Enable cards and choose compact labels.','Apply a coordinated palette and effect.','Deleting cookies may sign you out.','Control browser password saving. No raw passwords are displayed.','Manage this run’s transfers. Resume requires server support.','Select any heading to jump there.']
helpFA.push('روند استفاده، نوع کلیک و گزارش تب‌ها را به تفکیک پروفایل ببینید. ثبت فعالیت در شروع خاموش است.','با سازندهٔ ولورا و راه ارتباطی او آشنا شوید.')
helpEN.push('View activity by profile. Recording starts off.','Meet the creator of Velora.')
symbols.push(paths[8]);helpEN.push('Move bookmarks, save sessions and export your activity log.');helpFA.push('نشانک و سابقه وارد کنید یا از نشانی‌ها و گزارش فعالیت خروجی بگیرید.');function info(p){return (fa?helpFA:helpEN)[pages.indexOf(p)]||''}
function openDesk(p){
 if(p==='Insights'&&!$('prefs').hidden)requestAudit()
 
 if(!$('prefHelp'))return
 $('prefHelp').textContent=info(p)
 if(p==='Accounts')profileUI()
 if(p==='Cookies')desk('cookies')
 if(p==='Downloads')desk('jobs')
 if(p==='Calendar')paintCalendar()
}
function deskEvent(k,d){if(k==='exportDone')toast(tr('Saved','ذخیره شد'));
 if(k==='diary'&&d.id===currentID){audit=d;if(activePref==='Insights'&&!$('prefs').hidden)renderAudit()}
 
 if(k==='cleared'&&d==='cookies')desk('cookies');if(k==='tabs'){let id=d.items[d.index]?.profile||'main';if(currentID!==id){currentID=id;cookieRows=[];downloads=[];badge();openDesk(activePref);cmd('ext')}}
 if(k==='jar'){cookieRows=d;showCookie()}
 if(k==='jobs'){downloads=d;showFiles();if(state.card33)$('num33').textContent=d.filter(j=>j.status==='InProgress').length}
 if(k==='started'&&d===currentID&&state.notice!==false)toast(tr('Download started','دانلود شروع شد'))
}

let monthDate=new Date(),selectedDay=new Date()
const dayKey=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')
function calName(){return ['persian','gregory','islamic-civil'][['Solar','Gregorian','Hijri'].indexOf(opt('calendarMode','Solar'))]||'persian'}
const datePrint=(d,fmt,cal=calName())=>new Intl.DateTimeFormat(fa?'fa-IR':'en-US',{calendar:cal,...fmt}).format(d)
function plusDay(d,i){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+i,12)}
function monthStart(d){let n=Number(new Intl.DateTimeFormat('en-US',{calendar:calName(),numberingSystem:'latn',day:'numeric'}).format(d));return plusDay(d,1-n)}
function paintCalendar(){
 const p=$('calBoard');if(!p)return;p.replaceChildren()
 let first=monthStart(monthDate),next=monthStart(plusDay(first,33)),prev=monthStart(plusDay(first,-1))
 let h=el('div',p,'','entry')
 act(h,'‹',()=>{monthDate=prev;paintCalendar()},tr('Previous','ماه قبل'));el('b',h,datePrint(first,{month:'long',year:'numeric'}),'label')
 act(h,tr('Today','امروز'),()=>{selectedDay=monthDate=new Date();paintCalendar()});act(h,'›',()=>{monthDate=next;paintCalendar()},tr('Next','ماه بعد'))
 let grid=el('div',p,'','days'),start=state.monday?1:6
 for(let i=0;i<7;i++)el('small',grid,datePrint(new Date(2026,1,1+start+i),{weekday:'short'}))
 for(let i=0;i<(first.getDay()-start+7)%7;i++)el('span',grid)
 for(let d=first;d<next;d=plusDay(d,1)){let key=dayKey(d),b=act(grid,datePrint(d,{day:'numeric'}),()=>{selectedDay=d;paintCalendar()});b.classList.toggle('today',key===dayKey(new Date()));b.classList.toggle('sel',key===dayKey(selectedDay));b.classList.toggle('hasNote',!!ls['day'+key]);if(state.friday&&d.getDay()===5)b.style.color='#fa8094'}
 el('p',p,['persian','gregory','islamic-civil'].map(c=>datePrint(selectedDay,{day:'numeric',month:'long',year:'numeric'},c)).join('  ·  '))
 let memo=el('textarea',p);memo.dir='auto';memo.rows=3;memo.placeholder=tr('Day note, saved locally','یادداشت این روز، ذخیرهٔ خودکار روی دستگاه');memo.value=ls['day'+dayKey(selectedDay)]||'';memo.oninput=()=>{ls['day'+dayKey(selectedDay)]=memo.value;grid.querySelector('.sel')?.classList.toggle('hasNote',!!memo.value)}
}
const cards=[]
function card(en,faName,value,go){cards.push({name:tr(en,faName),value,go})}
const dateFormats=[['Solar date','تاریخ شمسی','persian'],['Gregorian date','تاریخ میلادی','gregory'],['Hijri date','تاریخ قمری','islamic-civil']]
for(let [en,fn,c] of dateFormats)card(en,fn,d=>datePrint(d,{day:'numeric',month:'long',year:'numeric'},c),'Calendar')
const daysBetween=(a,b)=>Math.round((a-b)/86400000)
card('Today’s note','یادداشت امروز',d=>ls['day'+dayKey(d)]||tr('Add note','ثبت یادداشت'),'Calendar')
card('Days left in month','روز تا پایان ماه',d=>daysBetween(plusDay(monthStart(plusDay(monthStart(d),33)),-1),plusDay(d,0)),'Calendar')
card('Month progress','پیشرفت ماه',d=>Math.floor(100*(daysBetween(plusDay(d,0),monthStart(d))+1)/daysBetween(monthStart(plusDay(monthStart(d),33)),monthStart(d)))+'%','Calendar')
card('Day of year','روز سال',d=>daysBetween(plusDay(d,0),new Date(d.getFullYear(),0,1,12))+1)
card('Year countdown','روز تا سال میلادی بعد',d=>daysBetween(new Date(d.getFullYear()+1,0,1,12),plusDay(d,0)))
card('Until Friday','روز تا جمعه',d=>(5-d.getDay()+7)%7)
card('Quarter','فصل میلادی',d=>'Q'+(1+Math.floor(d.getMonth()/3)))
card('Next appointment','یادداشت بعدی',d=>{for(let i=1;i<=366;i++){let v=plusDay(d,i),s=ls['day'+dayKey(v)];if(s)return datePrint(v,{month:'short',day:'numeric'})+' · '+s}return '—'},'Calendar')
card('Days this month','طول ماه',d=>daysBetween(monthStart(plusDay(monthStart(d),33)),monthStart(d)))
card('Next month','ماه آینده',d=>datePrint(plusDay(monthStart(d),33),{month:'long'}),'Calendar')
card('Local time zone','منطقه زمانی',()=>Intl.DateTimeFormat().resolvedOptions().timeZone)
card('UTC offset','اختلاف با گرینویچ',d=>'UTC '+(-d.getTimezoneOffset()/60))
card('Until midnight','تا نیمه‌شب',d=>String(23-d.getHours()).padStart(2,'0')+':'+String(59-d.getMinutes()).padStart(2,'0'))
card('Minutes elapsed','دقیقه از روز',d=>d.getHours()*60+d.getMinutes())
card('Unix time','زمان یونیکس',d=>Math.floor(+d/1000))
card('Week progress','پیشرفت هفته',d=>Math.floor(100*((d.getDay()+(state.monday?6:1))%7+d.getHours()/24)/7)+'%')
card('UTC date','تاریخ جهانی',d=>d.toISOString().slice(0,10))
const boot=Date.now()
card('Session minutes','دقایق فعالیت',()=>Math.floor((Date.now()-boot)/60000))
card('Pinned sites','سایت‌های خانه',()=>tiles.filter(x=>x.enabled).length,'Pinned sites')
card('Saved pages','صفحات نشست‌ها',()=>collections.reduce((s,g)=>s+g.urls.length,0),'Sessions')
card('Unique hosts','دامنه‌های باز',()=>new Set(items.filter(t=>t.url).map(t=>new URL(t.url).hostname)).size)
card('Recently closed','تب‌های بسته‌شده',()=>closedTabs.length,'Toolbar & tabs')
card('Duplicate tabs','تب‌های تکراری',()=>{let u=items.map(x=>x.url).filter(Boolean);return u.length-new Set(u).size})
card('History count','تعداد سابقه',()=>JSON.parse(ls.recent||'[]').length,'Privacy')
card('Active profile','پروفایل فعال',()=>who().name,'Accounts')
card('Enabled tools','ابزارهای فعال',()=>toolsList.filter((v,i)=>isOn(i)).length,'Extensions')
card('Network','اتصال شبکه',()=>navigator.onLine?tr('Online','آنلاین'):tr('Offline','آفلاین'))
card('Display','نمایشگر',()=>screen.width+' × '+screen.height)
card('Pixel ratio','مقیاس تصویر',()=>devicePixelRatio.toFixed(2)+'×')
card('Page language','زبان محیط',()=>document.documentElement.lang,'Language')
card('Download activity','دانلود فعال',()=>downloads.filter(d=>d.status==='InProgress').length,'Downloads')
card('Time left in hour','دقیقه تا ساعت بعد',d=>60-d.getMinutes())
card('Clipboard-free draft','پیش‌نویس یادداشت',()=>$('notes').value||'—','library')
card('Solar year','سال شمسی',d=>datePrint(d,{year:'numeric'},'persian'))
card('Tomorrow','فردا',d=>datePrint(plusDay(d,1),{weekday:'long',day:'numeric',month:'short'}),'Calendar')
for(let [city,cn,z] of [['Tehran','تهران','Asia/Tehran'],['Istanbul','استانبول','Europe/Istanbul'],['Tokyo','توکیو','Asia/Tokyo'],['Seoul','سئول','Asia/Seoul'],['New York','نیویورک','America/New_York'],['Berlin','برلین','Europe/Berlin'],['London','لندن','Europe/London'],['Singapore','سنگاپور','Asia/Singapore'],['Paris','پاریس','Europe/Paris'],['Sydney','سیدنی','Australia/Sydney'],['Dubai','دبی','Asia/Dubai'],['Toronto','تورنتو','America/Toronto'],['Mumbai','مومبای','Asia/Kolkata'],['Shanghai','شانگهای','Asia/Shanghai'],['Bangkok','بانکوک','Asia/Bangkok'],['Rome','رم','Europe/Rome'],['Madrid','مادرید','Europe/Madrid'],['Los Angeles','لس آنجلس','America/Los_Angeles'],['Vancouver','ونکوور','America/Vancouver'],['Moscow','مسکو','Europe/Moscow'],['Cairo','قاهره','Africa/Cairo'],['São Paulo','سائوپائولو','America/Sao_Paulo']]){
 let fmt=new Intl.DateTimeFormat(fa?'fa-IR':'en-GB',{timeZone:z,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});card(city,cn,d=>fmt.format(d))}
let prevMinute=-1
function cardsTick(force=false){let d=new Date();if(!force&&prevMinute===d.getMinutes()){if(state.card17)$('num17').textContent=cards[17].value(d);return}prevMinute=d.getMinutes()
 let count=0;cards.forEach(({name,value},i)=>{let b=$('box'+i);if(!b)return;b.hidden=!state['card'+i];if(b.hidden)return;count++;b.firstChild.textContent=state['mini'+i]?name.slice(0,3):name;b.title=name;b.lastChild.textContent=String(value(d))})
 if(count)$('widgets').hidden=false
 if(state.card33)desk('jobs')
}
const looks=['Sapphire','Jade','Dahlia','Aurora','Rose','Saffron','Caspian','Indigo','Plum','Opal','Citrus','Wave','Peony','Sky','Lagoon','Dune','Amethyst','Flame','Snow','Moss','Cedar','Cherry','Frost','Mint','Orchid']
function chooseLook(i){
 state.paper=i%6;state.simpleBg=false;state.fx=effects[(i*7)%effects.length];state.themeMode=i%4===2?'Light':'Dark';state.dockBlur=12+(i*3)%25;state.pill=14+i%17;state.tint='#ffffff';state.glassClock=true
 accent='hsl('+((i*137+218)%360)+' 80% 56%)';clearWall();$('opacity').value=67+i%22;$('blurSize').value=17+i%18;persist();save()
 for(let e of document.querySelectorAll('[data-pref]'))if(['dockBlur','pill','tint','simpleBg','glassClock'].includes(e.dataset.pref)){if(e.type==='checkbox')e.checked=state[e.dataset.pref];else e.value=state[e.dataset.pref];let o=e.nextElementSibling;if(o?.tagName==='OUTPUT')o.value=e.value}
 document.querySelectorAll('.fxGrid button').forEach((b,j)=>b.classList.toggle('selected',effects[j]===state.fx));show('');animateIn()
}
function styleLumen(){
 let b=document.body;b.classList.toggle('fa',fa);b.style.setProperty('--reading',opt('typeSize',23)+'px');b.style.setProperty('--thick',opt('typeBold',true)?'700':'400');b.style.setProperty('--hgap',opt('homeGap',12)+'px')
 for(let key of ['clockPlate','lowDate','heroCompact','quietDock','monoTime','widgetStack','widgetLeft','widgetHigh','hideLogo','noTips','softBackground','boxTitle','wideRows','calGlass','metricTabs','pillNav','quietSettings','lineClock'])b.classList.toggle(key,!!state[key])
 b.style.setProperty('--edge',opt('cardEdge',17)+'px')
 b.style.setProperty('--widgetText',opt('widgetText',14)+'px')
 b.style.setProperty('--sheetTint',opt('sheetTint',92)/100)
 b.style.setProperty('--timeOpacity',opt('timeOpacity',100)/100)
 b.style.setProperty('--tabWidth',opt('tabWidth',200)+'px')
 if($('num0'))cardsTick(true);if($('calendarTile')&&!$('calendarTile').hidden)$('widgets').hidden=false
 if($('calBoard')&&activePref==='Calendar')paintCalendar()
}

function startLumen(){
 let extFind=inp($('extensions'),tr('Find tools','جست‌وجوی ابزارها'));$('builtIn').before(extFind);extFind.oninput=()=>{for(const r of $('builtIn').children)r.hidden=!r.textContent.toLowerCase().includes(extFind.value.trim().toLowerCase())}
 let oldQuick=loadQuick;loadQuick=()=>{oldQuick();if(fa)for(let child of $('quick').children)child.dataset.caption=({'Telegram':'تلگرام','Music':'موسیقی','Calendar':'تقویم','YouTube':'یوتیوب','Mail':'ایمیل','Add site':'افزودن'})[child.dataset.caption]||child.dataset.caption}
 let draw=render;render=()=>{draw();if(fa)for(let x of document.querySelectorAll('.tab span'))if(x.textContent==='New Tab')x.textContent='تب جدید'}
 
 document.documentElement.lang=fa?'fa':'en'
 $('prefs').dir=$('drawer').dir=fa?'rtl':'ltr'
 let sub=el('p',$('prefContent'),'','sectionHint');sub.id='prefHelp';$('prefTitle').after(sub)
 function panelNode(pg,title,id){let p=el('div',$('rows'));p.id=id;section(pg,title,p);return p}
 let lang=option(15,'locale',tr('Language','زبان محیط'),'فارسی',['فارسی','English'])
 lang.oninput=()=>{state.locale=lang.value;persist();location.reload()}
 option(15,'typeSize',tr('Reading size','اندازهٔ متن تنظیمات'),23,['range',14,28]);option(15,'typeBold',tr('Bold labels','عنوان‌های ضخیم'),true)
 option(15,'nativeDigits',tr('Persian clock digits','رقم فارسی ساعت'),fa)
 panelNode(16,tr('Local profiles','پروفایل‌های محلی'),'people')
 panelNode(17,tr('Monthly planner','برنامه‌ریز ماهانه'),'calBoard')
 option(17,'calendarMode',tr('Calendar','نوع تقویم'),'Solar',['Solar','Gregorian','Hijri'])
 option(17,'monday',tr('Start on Monday','آغاز هفته از دوشنبه'),false)
 option(17,'friday',tr('Highlight Fridays','رنگ متمایز جمعه'),true)
 action(17,tr('Pin calendar to Home','نمایش تقویم در خانه'),tr('Toggle','تغییر وضعیت'),()=>{state.calHome=!state.calHome;persist();save();show('')})
 let q=el('div',$('widgets'));q.id='calendarTile';q.onclick=()=>openSettings('Calendar')
 let cardsGroup=panelNode(18,tr('Home cards','کارت‌های صفحه خانه'),'catalog')
 let bar=el('div',cardsGroup,'','micro')
 let filter=inp(bar,tr('Find a widget','جست‌وجوی ویجت'))
 act(bar,tr('Hide these cards','خاموش کردن این مجموعه'),()=>{cards.forEach((v,i)=>{state['card'+i]=false;$('cb'+i).checked=false});persist();save()})
 let grid=el('div',cardsGroup,'','catalogGrid')
 cards.forEach((v,i)=>{
 let box=el('div',$('widgets'));box.id='box'+i;box.hidden=true;el('span',box,v.name);el('b',box).id='num'+i
 if(v.go){box.style.cursor='pointer';box.onclick=()=>v.go==='library'?show('library'):openSettings(v.go)}
 let tile=el('div',grid,'','galleryCard');el('b',tile,v.name);el('small',tile,String(v.value(new Date())).slice(0,42))
 for(let [key,t] of [['card',tr('Show','نمایش')],['mini',tr('Short label','عنوان کوتاه')]]){
 let label=el('label',tile,t),cb=inp(label,t,'','checkbox');cb.id=(key==='card'?'cb':'mini')+i;cb.checked=!!state[key+i];cb.onchange=()=>{state[key+i]=cb.checked;persist();save()}}
 })
 filter.oninput=()=>[...grid.children].forEach((el,i)=>el.hidden=!cards[i].name.toLowerCase().includes(filter.value.trim().toLowerCase()))
 let look=panelNode(19,tr('Home presets','ترکیب‌های آمادهٔ خانه'),'lookGrid')
 looks.forEach((v,i)=>{let b=act(look,v,()=>chooseLook(i));b.style.backgroundImage='linear-gradient(125deg,hsla('+(i*137%360)+',78%,48%,.35),#05132c73),'+wallpapers[i%6]})
 let cp=panelNode(20,tr('Active profile cookies','کوکی‌های پروفایل فعال'),'jar')
 let line=el('div',cp,'','entry');let entry=inp(line,tr('Filter domains','نام دامنه'));entry.id='jarFilter';entry.oninput=showCookie
 act(line,tr('Refresh','بازخوانی'),()=>desk('cookies'));act(line,tr('Clear all','حذف همه'),()=>cmd('clear','cookies'));el('div',cp).id='jarList'
 let pass=panelNode(21,tr('Password manager','مدیریت رمز'),'pass')
 el('p',pass,tr('Settings apply to all local profiles. Only the active profile is cleared. Google Password Manager opens separately.','تنظیم ذخیرهٔ رمز برای همهٔ پروفایل‌هاست. پاک‌سازی فقط روی پروفایل فعال انجام می‌شود. مدیریت رمزهای گوگل در مرورگر پیش‌فرض باز می‌شود.'))
 let pw=document.querySelector('[data-pref=passwords]'),row=el('label',pass,tr('Offer to save passwords','پیشنهاد ذخیرهٔ رمز'),'entry'),cb=inp(row,'','','checkbox');cb.checked=pw.checked;cb.onchange=()=>{pw.checked=cb.checked;pw.oninput()};pw.addEventListener('change',()=>cb.checked=pw.checked)
 act(pass,tr('Google Password Manager','مدیریت رمزهای گوگل'),()=>cmd('google','pass'))
 act(pass,tr('Clear saved passwords','پاک‌سازی رمزهای ذخیره‌شده'),()=>desk('forget'))
 panelNode(22,tr('Current transfers','دانلودهای این نشست'),'files');fileUI()
 option(22,'notice',tr('Notify on start','اعلان شروع دانلود'),true);option(22,'fileSpeed',tr('Transfer rate','سرعت دریافت'),true);option(22,'fileType',tr('File type','نوع فایل'),false);option(22,'eta',tr('Estimated time','زمان باقی‌مانده'),false)
 let docs=panelNode(23,tr('Browse topics','فهرست راهنما'),'docs')
 pages.forEach((name,i)=>{act(docs,fa?faPages[i]:name,()=>{$('findPref').value='';prefs(name)});el('p',docs,info(name))})
 for(let [k,en,f] of [
 ['clockPlate','Clock glass','شیشهٔ پشت ساعت'],['lowDate','Subtle date','تاریخ کم‌رنگ'],['heroCompact','Compact home','خانهٔ فشرده'],['quietDock','Soft icons','آیکون‌های ملایم'],['monoTime','Monospace clock','ارقام هم‌عرض'],['widgetStack','Stack widgets','چیدمان ستونی'],['widgetLeft','Align widgets to start','تراز ویجت‌ها با ابتدا'],['widgetHigh','Widgets above links','ویجت‌ها بالای میان‌برها'],['hideLogo','Hide settings logo','مخفی کردن نشان تنظیمات'],['noTips','Hide help subtitles','مخفی کردن زیرعنوان راهنما'],['softBackground','Dim Home','کاهش نور خانه'],['boxTitle','Underline titles','زیرخط عنوان‌ها'],['wideRows','Spacious settings','فاصلهٔ بیشتر ردیف‌ها'],['calGlass','Calendar panel','پنل تفکیک‌شدهٔ تقویم'],['metricTabs','Number tabs','شماره‌گذاری تب‌ها'],['pillNav','Pill navigation','منوی کپسولی'],['quietSettings','Minimal settings','تنظیمات ساده'],['lineClock','Clock underline','خط زیر ساعت']])option(['clockPlate','lowDate','monoTime','lineClock'].includes(k)?2:k.startsWith('widget')?3:0,k,tr(en,f),false)
 for(let [k,en,f,d,min,max] of [['homeGap','Home spacing','فاصلهٔ خانه',12,0,36],['cardEdge','Card radius','قوس کارت‌ها',17,0,32],['widgetText','Widget text','قلم ویجت',14,11,22],['sheetTint','Settings opacity','شفافیت پنل',92,65,100],['timeOpacity','Clock visibility','وضوح ساعت',100,40,100],['tabWidth','Tab width','عرض تب',200,120,350]])option(0,k,tr(en,f),d,['range',min,max])
 let entryBtn=(id,path,page)=>{let b=document.createElement('button');b.innerHTML=svg(path);b.title=fa?faPages[pages.indexOf(page)]:page;b.id=id;b.onclick=()=>openSettings(page);$('bar').insertBefore(b,$('impBtn'));return b}
 entryBtn('dlkey',paths[8],'Downloads');entryBtn('userKey',symbols[16],'Accounts');badge()
 let langBtn=act($('prefSide'),fa?'English  /  فارسی':'فارسی  /  English',()=>{$('findPref').value='';prefs('Language')});langBtn.id='langBtn';$('findPref').before(langBtn)
 $('date').onclick=()=>openSettings('Calendar');$('date').style.cursor='pointer';$('date').title=tr('Calendar','تقویم')
 document.querySelectorAll('#prefnav button span').forEach((s,i)=>s.textContent=fa?faPages[i]:pages[i])
 profileUI();paintCalendar();transferSettings();auditPageInit()
}
function liveClock(){
 let d=new Date(),format=state.nativeDigits??fa?'fa-IR':'en-GB'
 let parts=new Intl.DateTimeFormat(format,{hour:'2-digit',minute:'2-digit',second:state.seconds?'2-digit':undefined,hour12:$('twelve').checked}).formatToParts(d)
 $('clock').textContent=parts.map(p=>p.value).join('');$('clock').dir='ltr'
 $('date').textContent=datePrint(d,{weekday:'long',month:'long',day:'numeric'},$('persian').checked||fa&&ls.forceGreg!=='yes'?'persian':'gregory')
 let box=$('calendarTile');if(box){box.hidden=!(state.calHome??true);box.textContent=datePrint(d,{day:'numeric',month:'long'},calName())+'  ↗';if(!box.hidden)$('widgets').hidden=false}
}

const localMap={}
pages.forEach((v,i)=>localMap[v]=faPages[i])
for(let pair of `Light|روشن
Dark|تیره
System|سیستم
Color mode|حالت رنگ
Accent color|رنگ تأکیدی
Glass opacity|شفافیت شیشه
Background blur|محو شدن پس‌زمینه
Window corner radius|قوس گوشهٔ پنجره
Compact settings|تنظیمات فشرده
Interface font|قلم برنامه
Disable focus glow|غیرفعال‌کردن نور کادر
Wallpaper collection|مجموعهٔ پس‌زمینه
Personal wallpaper|تصویر دلخواه
Choose file|انتخاب فایل
Darken wallpaper|تیره کردن تصویر
Solid background|رنگ ساده
Clock typeface|قلم ساعت
Font weight|ضخامت قلم
Letter spacing|فاصلهٔ حروف
Clock color|رنگ ساعت
Clock scale|اندازهٔ ساعت
12-hour format|قالب ۱۲ ساعته
Show seconds|نمایش ثانیه
Hide clock and date|مخفی کردن ساعت و تاریخ
Hide date only|مخفی کردن تاریخ
Persian calendar|تقویم شمسی
World clock|ساعت جهانی
World clock city|شهر ساعت جهانی
Focus timer|زمان‌سنج تمرکز
Session minutes|مدت تمرکز به دقیقه
Daily task|کار روزانه
Sticky note|یادداشت چسبان
Open tab count|تعداد تب‌های باز
Hide quick links|مخفی کردن میان‌برها
Transparent dock|نوار شفاف
Hide labels|مخفی کردن عنوان‌ها
Icon size|اندازهٔ آیکون
Vertical tabs|تب‌های عمودی
Compact toolbar|نوار ابزار فشرده
Hide tab icons|مخفی کردن آیکون تب‌ها
Hide loading indicator|مخفی کردن نشان بارگذاری
Hide Import button|مخفی کردن دکمهٔ انتقال
Hide bookmark button|مخفی کردن دکمهٔ نشانک
Address prompt|متن نوار آدرس
Confirm closing multiple tabs|تأیید بستن چند تب
Restore sites at launch|بازیابی سایت‌ها در شروع
Saves up to 25 open URLs locally.|حداکثر ۲۵ آدرس روی دستگاه ذخیره می‌شود.
Reduce motion|کاهش حرکت
Animation intensity|شدت انیمیشن
Follow pointer light|بازتاب نور نشانگر
Icon bounce|جهش آیکون
Click ripple|موج کلیک
Launch animation|انیمیشن شروع
Disable search animation|غیرفعال‌کردن افکت جست‌وجو
Replay animation|تکرار انیمیشن
Play|پخش
Search engine|موتور جست‌وجو
Google results style|سبک نتایج گوگل
Search in new tab|جست‌وجو در تب جدید
Search prompt|متن کادر جست‌وجو
Field width|عرض کادر
Field radius|قوس کادر
Google preferences|تنظیمات گوگل
Extensions and tools|افزونه‌ها و ابزارها
Built-in tools|ابزارهای داخلی
Installed|نصب‌شده‌ها
Installed extensions|افزونه‌های نصب‌شده
Enable a tool, then click its icon to run it. Pins appear beside the address bar.|ابزار را روشن کنید و برای اجرا روی آیکونش بزنید. سنجاق‌ها کنار نوار آدرس قرار می‌گیرند.
Pinned extensions toggle on and off. Popup windows are not supported.|با سنجاق، افزونه را روشن و خاموش کنید. پنجرهٔ اختصاصی افزونه پشتیبانی نمی‌شود.
Choose an unpacked extension folder containing manifest.json. Only load extensions you trust.|پوشهٔ افزونهٔ مورد اعتماد را که حاوی manifest.json است انتخاب کنید.
＋ Load unpacked|افزودن از پوشه
Visit Chrome Web Store ↗|فروشگاه کروم ↗
Direct store installation and some Chrome APIs are unavailable.|نصب مستقیم از فروشگاه و برخی قابلیت‌های کروم در دسترس نیستند.
Remember history|ذخیرهٔ سابقه
Tracking prevention|جلوگیری از ردیابی
Form autofill|تکمیل خودکار فرم
Offer password saving|پیشنهاد ذخیرهٔ رمز
Browsing history list|فهرست سابقه
Clear|پاک‌سازی
Web cache|حافظهٔ موقت
Website cookies|کوکی سایت‌ها
Preferred website theme|حالت ترجیحی سایت‌ها
Sites choose whether to follow this preference.|پشتیبانی به هر سایت بستگی دارد.
Default zoom|بزرگ‌نمایی پیش‌فرض
JavaScript on websites|جاوااسکریپت سایت‌ها
Link previews|نمایش آدرس لینک
Page context menus|منوی راست‌کلیک
Browser zoom shortcuts|کلیدهای بزرگ‌نمایی
Pinch zoom|بزرگ‌نمایی با دو انگشت
Swipe navigation|پیمایش با کشیدن
Developer tools|ابزار توسعه
Website dialogs|پنجره‌های گفتگو
Reload open sites after changing.|پس از تغییر صفحه را دوباره بارگذاری کنید.
Download folder|پوشهٔ دانلود
Choose|انتخاب
View|مشاهده
Import browser data|ورود اطلاعات مرورگر
Import|انتقال
Inactive tabs|تب‌های غیرفعال
Suspend|تعلیق
Save open sites|ذخیرهٔ سایت‌های باز
Saved workspace|محیط ذخیره‌شده
Restore|بازیابی
History & bookmarks|سابقه و نشانک‌ها
Keyboard commands|فرمان‌های صفحه‌کلید
Edit the dock below Search|ویرایش نوار زیر جست‌وجو
Show Add site|نمایش افزودن سایت
Open links in new tabs|باز کردن لینک در تب جدید
Site spacing|فاصلهٔ سایت‌ها
Dock blur|محو شدن نوار
Circular icons|آیکون گرد
Monochrome icons|آیکون تک‌رنگ
Select open tabs to save|انتخاب تب‌ها برای ذخیره
Show pinned sessions on Home|نمایش نشست‌ها در خانه
Skip sites already open|نادیده گرفتن سایت‌های باز
Hide sessions toolbar button|مخفی کردن دکمهٔ نشست‌ها
DNS lookup and custom host mapping|استعلام دی‌ان‌اس و تعیین مقصد دامنه
Click an effect to select and preview|برای انتخاب و پیش‌نمایش روی افکت بزنید
Duration in milliseconds|مدت به میلی‌ثانیه
Intensity|شدت
Particle count|تعداد ذرات
Search font size|قلم جست‌وجو
Glass tint|رنگ شیشه
Hide magnifier|مخفی کردن ذره‌بین
Year progress|پیشرفت سال
Day progress|پیشرفت روز
Second city|شهر دوم
Bookmark count|تعداد نشانک‌ها
Saved sessions|نشست‌های ذخیره‌شده
Habit counter|شمارندهٔ عادت
Stopwatch|کرنومتر
Daily goal|هدف روزانه
Countdown date|شمارش معکوس
Week number|شمارهٔ هفته
ISO date|تاریخ استاندارد
Weekday|روز هفته
Battery level|درصد باتری
Goal text|متن هدف
Countdown target|تاریخ هدف
Widget gap|فاصلهٔ ویجت‌ها
Widget radius|قوس ویجت
Date font size|اندازهٔ تاریخ
Silver clock gradient|درخشش نقره‌ای ساعت
Clock depth|سایهٔ ساعت
Bold time|ساعت ضخیم
Remove date shadow|حذف سایهٔ تاریخ
Compact widgets|ویجت فشرده
Glass widget borders|لبهٔ شیشه‌ای ویجت
Reverse widget order|ترتیب معکوس
Desaturate toolbar|نوار تک‌رنگ
Smaller tab titles|عنوان‌های کوچک‌تر
Left align address|آدرس چپ‌چین
Flat tabs|تب ساده
Subtle placeholder text|متن راهنمای ملایم
Solid toolbar|نوار یکدست
Larger toolbar icons|آیکون بزرگ
Round controls|کنترل‌های گرد
Move tab to the left|انتقال تب به چپ
Move tab to the right|انتقال تب به راست
Mute background tabs|قطع صدای سایر تب‌ها
Unmute background tabs|وصل صدای سایر تب‌ها
Move|انتقال
Mute|قطع صدا
Unmute|وصل صدا
Find a setting|جست‌وجوی تنظیمات
No matching setting|تنظیمی پیدا نشد
Search results|نتایج جست‌وجو
Open|باز کردن
Save|ذخیره
Cancel|انصراف
Add|افزودن
Edit|ویرایش
Use current site|استفاده از سایت فعلی
Restore defaults|بازگشت به پیش‌فرض
Sort A–Z|مرتب‌سازی
Site name|نام سایت
Icon|نماد
Session name|نام نشست
Save selection|ذخیرهٔ انتخاب
Current|فعلی
All|همه
None|هیچ‌کدام
Rename|تغییر نام
Delete|حذف
Duplicate|کپی
Pin to home|سنجاق به خانه
Unpin|برداشتن سنجاق
Open all|باز کردن همه
Add selected|افزودن انتخاب‌شده‌ها
Open websites first. Blank tabs are not stored.|ابتدا سایتی باز کنید. تب خالی ذخیره نمی‌شود.
Select open sites above to save a group on this computer.|سایت‌های باز را انتخاب کنید و روی همین دستگاه ذخیره کنید.
New Tab|تب جدید
Search or enter address|جست‌وجو یا ورود آدرس
Search the web|جست‌وجو در وب
Click to preview your effect|برای نمایش افکت کلیک کنید
Tools|ابزارها
Library|کتابخانه
Bookmarks|نشانک‌ها
History|سابقه
Notes|یادداشت‌ها
Print|چاپ
Always on top|همیشه روی صفحه
Reopen last closed tab|بازیابی آخرین تب
Save tabs|ذخیره تب‌ها
Restore tabs|بازیابی تب‌ها
No entries yet|هنوز چیزی ثبت نشده
Start|شروع
Stop|توقف
Focus|تمرکز
Original|اصلی
Glass|شیشه‌ای
Reader|مطالعه
Compact|فشرده
Strict|سخت‌گیرانه
Balanced|متعادل
Solar|شمسی
Gregorian|میلادی
Hijri|قمری
Clear rules|حذف قوانین
Discard edits|لغو تغییرات
Save rules|ذخیرهٔ قوانین
Look up|استعلام
Local domain overrides|مقصدهای محلی دامنه
DNS server IPv4|آی‌پی سرور دی‌ان‌اس
One exact hostname and IPv4 address per line. Only use trusted addresses. Saved rules apply to Velora on the next launch. Remove outdated entries if a site stops loading.|در هر خط دامنه و آی‌پی معتبر را با فاصله بنویسید. قوانین از اجرای بعدی اعمال می‌شوند.
Look up a hostname using your system or send this lookup to a provider. Custom uses standard DNS via Windows nslookup. This does not change the default resolver.|یک دامنه را با سیستم یا سرویس انتخابی بررسی کنید. این کار دی‌ان‌اس پیش‌فرض را تغییر نمی‌دهد.
Custom|دلخواه
Search your library|جست‌وجو در کتابخانه
Write a note…|یادداشت تازه
Choose a browser profile on this PC.|پروفایل مرورگر را انتخاب کنید.
Import selected|انتقال موارد انتخابی
Google services|خدمات گوگل
Clear local history list|پاک‌سازی سابقهٔ محلی
Mute / unmute tab|قطع یا وصل صدا
Suspend inactive silent tabs|تعلیق تب‌های بی‌صدا
Save visible page as PNG|ذخیرهٔ تصویر صفحه
Find an action or tab|جست‌وجوی فرمان یا تب
Add site|افزودن
Google Password Manager ↗|رمزهای گوگل ↗
New tab|تب جدید
Pin to toolbar|سنجاق به نوار
Quick notes|یادداشت سریع
Tab rescue|بازیابی تب
Capture|عکس صفحه
Clean link|پیوند پاک
Night switch|تغییر حالت شب
Save workspace|ذخیرهٔ محیط
Restore workspace|بازیابی محیط
Sleep tabs|تعلیق تب‌ها
Audio switch|کنترل صدا
Download shelf|پنل دانلود
Pin window|سنجاق پنجره
Bookmark|نشانک
Print to PDF|چاپ پی‌دی‌اف
Duplicate tab|تکثیر تب
Tab finder|جست‌وجوی تب
Zoom reset|زوم اصلی`.split('\n')){let [a,b]=pair.split('|');localMap[a]=b}
const translate=v=>fa&&Object.hasOwn(localMap,v)?localMap[v]:v
function localize(root){
 if(!fa)return
 let walk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 while(walk.nextNode()){let text=walk.currentNode
 if(text.parentElement.closest('script,style,#tabs,#rail,.label,#listBox,#jarList,#jobs,.pickList,summary,#people b,#savedStrip,textarea'))continue
 let t=text.data.trim();if(t&&translate(t)!==t){if(text.parentElement.tagName==='OPTION'&&!text.parentElement.hasAttribute('value'))text.parentElement.value=t;text.data=translate(t)}}
 for(let e of root.querySelectorAll('[placeholder],[title],[data-caption]'))for(let k of ['placeholder','title','data-caption'])if(e.hasAttribute(k)){let s=e.getAttribute(k);if(translate(s)!==s)e.setAttribute(k,translate(s))}
}
if(fa){
 const translateLater=new MutationObserver(changes=>{let set=new Set();for(let x of changes){if(x.target.nodeType===1&&!x.target.closest('#clock,#date,#widgets,#quick,#bar,#tabs,#rail,#jobs,#jarList,.fxMask,body > script'))set.add(x.target)}for(let p of set)if(p!==document.body)localize(p)})
 translateLater.observe($('prefs'),{subtree:true,childList:true});translateLater.observe($('drawer'),{subtree:true,childList:true})
}

const moreTools=[
['Profile switch','انتخاب حساب','Accounts'],['My calendar','تقویم من','Calendar'],['Downloads','دانلودها','Downloads'],['Site cookies','کوکی‌ها','Cookies'],['Session manager','نشست‌های من','Sessions'],['Favorite sites','ویرایش سایت‌ها','Pinned sites'],['Widget studio','گالری ویجت','Widget gallery'],['Theme gallery','سبک‌های آماده','Looks'],['Translate UI','زبان محیط','Language'],['DNS lookup','استعلام دامنه','DNS'],['Password settings','تنظیمات رمز','Passwords'],['Help center','مرکز راهنما','Guide'],['Search studio','افکت‌های جست‌وجو','Search effects'],['Clock studio','ویرایش ساعت','Clock & fonts'],['Site preferences','تنظیمات سایت','Site controls'],['Wallpaper library','انتخاب تصویر','Wallpapers']]
for(let [en,fn,page] of moreTools)toolsList.push([tr(en,fn),info(page),symbols[pages.indexOf(page)],()=>openSettings(page)])
if(fa){
 let names=['زمان‌سنج تمرکز','یادداشت سریع','بازگردانی تب','ثبت تصویر','پیوند پاک','تغییر حالت شب','ذخیرهٔ محیط','بازیابی محیط','تعلیق تب‌ها','کنترل صدا','پنل دانلود','سنجاق پنجره','نشانک','چاپ به پی‌دی‌اف','تکثیر تب','جست‌وجوی تب','زوم اصلی','سابقه']
 let subs=['شروع یا پایان تمرکز','نوشتن روی دستگاه','باز کردن آخرین تب بسته‌شده','ذخیرهٔ بخش قابل مشاهده','کپی بدون شناسه‌های تبلیغاتی رایج','تعویض روشن و تیره','ثبت نشانی تب‌های فعلی','باز کردن آدرس‌های ذخیره‌شده','کاهش فعالیت تب‌های پس‌زمینه','قطع و وصل صدای تب','مشاهدهٔ دریافت‌ها','نمایش روی پنجره‌های دیگر','ثبت سایت فعلی','پنجره چاپ ویندوز','باز کردن مجدد همین سایت','یافتن تب‌ها و دستورات','بازگرداندن به صد درصد','جست‌وجو در سابقه']
 names.forEach((v,i)=>{toolsList[i][0]=v;toolsList[i][1]=subs[i]})
}
function bootLumen(){
 if(ls.persian==null)$('persian').checked=fa
 if(fa){$('search').placeholder='جست‌وجو در وب';$('url').placeholder='جست‌وجو یا ورود آدرس'}
 localize(document.body);if(fa){$('worldTime').previousElementSibling.textContent='توکیو';$('userKey').title='حساب‌ها'}
}

function extraTool(en,f,tip,tf,i,run){toolsList.push([tr(en,f),tr(tip,tf),symbols[i],run])}
extraTool('Copy title','کپی عنوان','Current website','عنوان صفحهٔ فعلی',5,()=>desk('clip,title'))
extraTool('Copy links','کپی گروهی','Current profile only','آدرس تب‌های پروفایل فعال',11,()=>desk('clip,all'))
extraTool('Sort tabs','مرتب‌سازی تب‌ها','Order by page title','بر اساس عنوان صفحه',4,()=>desk('sort'))
extraTool('Reload sites','بارگذاری دوباره','Refresh this profile','تازه‌سازی تب‌های این پروفایل',1,()=>{if(confirm(tr('Reload all sites in this profile?','سایت‌های این پروفایل دوباره بارگذاری شوند؟')))desk('refresh')})
extraTool('Go to top','ابتدای صفحه','Scroll up','پیمایش تا بالا',9,()=>desk('scroll,top'))
extraTool('Go to bottom','انتهای صفحه','Scroll down','پیمایش تا پایین',10,()=>desk('scroll,bottom'))
extraTool('Next tab','تب بعدی','Cycle forward','انتخاب تب بعدی',4,()=>cmd('select',(idx+1)%items.length))
extraTool('Previous tab','تب قبلی','Cycle back','انتخاب تب قبلی',4,()=>cmd('select',(idx+items.length-1)%items.length))
extraTool('Bookmark tabs','نشانک گروهی','All open pages','ثبت همهٔ آدرس‌های باز',11,()=>{merge('saved',items.map(v=>v.url).filter(u=>u));show('library')})
extraTool('Move left','جابه‌جایی به چپ','Move active tab','انتقال تب فعال',4,()=>cmd('moveTab',-1))
extraTool('Move right','جابه‌جایی به راست','Move active tab','انتقال تب فعال',4,()=>cmd('moveTab',1))
extraTool('Background silence','سکوت پس‌زمینه','Mute other pages','قطع صدای سایر صفحات',7,()=>cmd('muteOthers',1))
extraTool('Restore audio','بازگردانی صدا','Unmute other tabs','وصل صدای سایر صفحات',7,()=>cmd('muteOthers',0))
extraTool('Zoom in','درشت‌نمایی','Increase zoom','بزرگ‌تر کردن صفحه',2,()=>cmd('zoom','+'))
extraTool('Zoom out','کوچک‌نمایی','Decrease zoom','کوچک‌تر کردن صفحه',2,()=>cmd('zoom','-'))
extraTool('Reopen last set','بازکردن تب‌های بسته','Last five closed tabs','تا پنج تب آخر',12,()=>{closedTabs.splice(-5).reverse().forEach(u=>cmd('new',u))})
function verifyLumen(){
 let report={cards:cards.length,presets:looks.length},mode=state.calendarMode
 for(let cal of ['Solar','Gregorian','Hijri']){state.calendarMode=cal;paintCalendar();report[cal]=document.querySelectorAll('.days button').length}
 state.calendarMode=mode;paintCalendar()
 let old=state.card0;state.card0=true;save();report.tile=!$('box0').hidden;state.card0=old;save()
 report.tools=toolsList.length;report.persian=fa;report.switches=document.querySelectorAll('#catalog input[type=checkbox]').length
 return report
}

if(fa){
 const oldTick=tick;tick=()=>{oldTick();$('city').textContent=({'Tokyo':'توکیو','Tehran':'تهران','Dubai':'دبی','New York':'نیویورک','Sydney':'سیدنی','Paris':'پاریس','London':'لندن'})[opt('zone','Tokyo')]||opt('zone','Tokyo')}
}

const MSday=86400000
const words=(en,persian)=>tr(en,persian)
const num=x=>Number(x).toLocaleString(fa?'fa-IR':'en-US')
function spanTime(seconds){return seconds>=3600?num(Math.floor(seconds/3600))+tr('h ',' س ')+num(Math.floor(seconds%3600/60))+tr('m',' د'):seconds>=60?num(Math.floor(seconds/60))+tr('m ',' د ')+num(seconds%60)+tr('s',' ث'):num(seconds)+tr(' sec',' ثانیه')}
const types={visit:tr('Visited','بازدید'),use:tr('In focus','استفاده'),closed:tr('Tab closed','بستن تب'),start:tr('Started','شروع ثبت'),exit:tr('Exit','خروج از برنامه'),ip:tr('Public IP','آی‌پی عمومی'),download:tr('Download','شروع دانلود'),switch:tr('Tab selected','انتخاب تب'),fail:tr('Failed load','خطای بارگذاری')}
let audit={rows:[],days:30,exclude:''},reportDays=7,showIP=false,reportSite='',chosenMetric='visits',logSize=50,logType='',logFilter='',logSession='',auditPage=0
const metricNames={visits:tr('Visits','بازدید'),seconds:tr('Foreground time','زمان پیش‌زمینه'),hits:tr('Clicks','کلیک')}
function metricItem(n,v){return n==='seconds'?spanTime(v):num(v)}
const tintList=['#749cff','#40ccb3','#a590ff','#ffbf71','#f682aa','#6ac3ed']
function auditPageInit(){
 let p=el('div',$('rows'));p.id='insight';section(24,tr('Profile activity','فعالیت پروفایل'),p)
 let a=el('div',$('rows'));a.id='creator';section(25,tr('About Velora','دربارهٔ ولورا'),a)
 let brand=el('div',a,'','authorCover');let logo=el('img',brand);logo.src='logo.png';logo.alt='Velora'
 el('div',brand,'VELORA   /   INSIGHT','aEdition')
 el('h2',brand,'alirezarezaei')
 el('p',brand,tr('Creator & product designer','سازنده و طراح محصول'))
 el('p',a,tr('Velora grew from alirezarezaei’s idea for a Windows browser where Persian typography, glass controls and personalized spaces feel at home together. The care shows in details like the Persian calendar, the range of clock faces and the choice of what stays on your home page.','ولورا از ایدهٔ alirezarezaei برای ساخت مرورگری در ویندوز شکل گرفت که در آن زبان فارسی و شخصی‌سازی از همان صفحهٔ اول دیده شوند. توجه او به جزئیات را می‌توان در انتخاب قلم وزیر، تقویم شمسی و آزادی چیدمان ساعت و ویجت‌ها دید.'),'bio')
 let credit=el('div',a,'','credit')
 for(let [label,v] of [[tr('Concept & creative direction','ایده و هدایت طراحی'),'alirezarezaei'],[tr('Development','پیاده‌سازی'),tr('With OpenAI Codex','با کمک OpenAI Codex')],[tr('Browser engine','موتور مرورگر'),'Microsoft WebView2 · Chromium'],[tr('Typography','قلم'),'Vazir · SIL OFL 1.1']]){let row=el('div',credit,'','pair');el('span',row,label);el('b',row,v)}
 let contact=act(a,'@ALIREZA123Aa8',()=>{show('');cmd('new','https://t.me/ALIREZA123Aa8')},tr('Telegram','تلگرام'));contact.className='contact';contact.dir='ltr';contact.insertAdjacentHTML('afterbegin',svg('M2 11L22 3L18 21L11 15L17 9L8 14Z'))
}
function filters(days){
 let start=new Date();start.setHours(0,0,0,0);start.setDate(start.getDate()-days+1)
 return audit.rows.filter(r=>r.stamp>=+start&&(!reportSite||r.site===reportSite))
}
const clicks=r=>(r.links||0)+(r.buttons||0)+(r.other||0)
function summarize(rows){
 let out={visits:0,seconds:0,hits:0,links:0,buttons:0,other:0,domains:new Set()}
 for(let r of rows){out.visits+=+(r.type==='visit');out.seconds+=r.seconds;out.hits+=clicks(r);out.links+=r.links;out.buttons+=r.buttons;out.other+=r.other;if(r.site)out.domains.add(r.site)}
 return out
}
function panelBox(p,title,extra=''){let c=el('div',p,'','plot '+extra);el('h3',c,title);return c}
function choose(p,opts,v,fn){let e=el('select',p);for(let [k,s] of opts)e.add(new Option(s,k));e.value=v;e.onchange=()=>fn(e.value);return e}
function segments(p,opts,val,fn){let row=el('div',p,'','insSeg');for(let [id,t] of opts)act(row,t,()=>fn(id)).classList.toggle('picked',id===val);return row}
function numberChart(p,rows){
 let data=summarize(rows),stats=el('div',p,'','statGrid')
 for(let [k,v] of Object.entries({...metricNames,domains:tr('Unique domains','دامنه‌های یکتا')})){
 let b=el('div',stats,'','stat');el('small',b,v);el('b',b,k==='domains'?num(data.domains.size):metricItem(k,data[k]));if(chosenMetric===k)b.classList.add('current')
 if(k!=='domains'){b.style.cursor='pointer';b.onclick=()=>{chosenMetric=k;renderAudit()}}
 }
 let grid=el('div',p,'','reportGrid'),trend=panelBox(grid,metricNames[chosenMetric]+tr(' over time',' در طول زمان'),'trend')
 let now=new Date(),len=reportDays===1?24:reportDays,values=Array(len).fill(0),labels=[],histo=Array(24).fill(0),sites=new Map()
 for(let i=0;i<len;i++){let d=plusDay(now,i-len+1);labels.push(reportDays===1?num(i)+':00':datePrint(d,{day:'numeric',month:'short'}))}
 for(let r of rows){let d=new Date(r.stamp),v=chosenMetric==='hits'?clicks(r):chosenMetric==='seconds'?r.seconds:+(r.type==='visit')
 let x=reportDays===1?d.getHours():len-1-daysBetween(plusDay(now,0),plusDay(d,0));if(x>=0&&x<len)values[x]+=v;histo[d.getHours()]+=v;if(r.site&&v)sites.set(r.site,(sites.get(r.site)||0)+v)}
 let hi=Math.max(1,...values),coords=values.map((v,i)=>[13+474*i/(len-1),145-(122*v/hi)])
 let path=coords.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ')
 let chart=el('div',trend,'','trendSvg')
 chart.innerHTML='<svg viewBox="0 0 500 168" role="img"><defs><linearGradient id="wash" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#709bff" stop-opacity=".42"/><stop offset="1" stop-color="#709bff" stop-opacity=".02"/></linearGradient></defs>'+[23,64,105,145].map(y=>'<path d="M13 '+y+' H487" stroke="currentColor" opacity=".14" stroke-dasharray="4 4"/>').join('')+'<path d="'+path+' L487 145H13Z" fill="url(#wash)"/><path d="'+path+'" stroke="#739fff" fill="none" stroke-width="3" stroke-linejoin="round"/>'+coords.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(len>31?2:4)+'" fill="#91b7ff"><title>'+labels[i]+' · '+metricItem(chosenMetric,values[i])+'</title></circle>').join('')+'</svg>'
 let axis=el('div',trend,'','pair axis');axis.dir='ltr';for(let i of [0,Math.floor(len/2),len-1])el('span',axis,labels[i])
 let donut=panelBox(grid,tr('Clicks by target','نوع کلیک'),'donutCard')
 let disk=el('div',donut,'','ring');let end=0,stops=[]
 for(let [i,key] of ['links','buttons','other'].entries()){
 let prev=end;end+=data[key]*100/Math.max(1,data.hits);stops.push(tintList[i]+' '+prev+'% '+end+'%')
 let r=el('div',donut,'','pair');el('i',r).style.background=tintList[i];el('span',r,[tr('Links','پیوندها'),tr('Buttons','دکمه‌ها'),tr('Other','سایر')][i]);el('b',r,num(data[key]))}
 disk.style.background=data.hits?'conic-gradient('+stops.join(',')+')':'#8495bd29';el('b',disk,num(data.hits))
 let top=panelBox(grid,tr('Top domains','دامنه‌های برتر'),'ranking'),ranking=[...sites].sort((a,b)=>b[1]-a[1]).slice(0,8)
 if(!ranking.length)el('p',top,tr('No data for this metric','داده‌ای برای این معیار نیست'))
 for(let [i,[host,v]] of ranking.entries()){let r=el('div',top,'','pair');let b=act(r,host,()=>{reportSite=host;renderAudit()});b.dir='ltr';el('b',r,metricItem(chosenMetric,v));let bar=el('div',top,'','meter');let fill=el('i',bar);fill.style.cssText='width:'+v*100/ranking[0][1]+'%;background:'+tintList[i%6]}
 let hourly=panelBox(grid,tr('Hours of the day','ساعت‌های روز'),'hours')
 let graph=el('div',hourly,'','cols');let high=Math.max(...histo,1)
 histo.forEach((v,i)=>{let b=el('i',graph);b.style.height=(v?Math.max(4,100*v/high):1)+'%';b.title=num(i)+':00 · '+metricItem(chosenMetric,v)})
 let bottom=el('div',hourly,'','pair axis');bottom.dir='ltr';for(let v of ['00','06','12','18','23'])el('small',bottom,v)
 if(Math.max(...histo))el('p',hourly,tr('Peak hour  ','اوج فعالیت در ساعت ')+num(histo.indexOf(high))+':00')
 el('small',p,tr('Foreground time is sampled every second. Idle time can count. Visits are page loads. Clicks and time are grouped by page in intervals of up to 15 minutes.','زمان پیش‌زمینه هر ثانیه برآورد می‌شود و ممکن است شامل زمان بی‌کاری باشد. بازدید یعنی بارگذاری صفحه. کلیک و زمان برای هر صفحه در بازه‌های حداکثر ۱۵ دقیقه ثبت می‌شوند.'))
}
function logView(p,rows){
 let f=el('div',p,'','auditFilters');let input=inp(f,tr('Search a domain','جست‌وجوی دامنه'),logFilter)
 let list=el('div',p,'','auditList')
 function draw(){
 list.replaceChildren();let filtered=rows.filter(r=>(!logType||r.type===logType)&&(!logSession||r.sid===logSession)&&r.site.includes(logFilter)).reverse()
 let countRow=el('div',list,'','pair')
 el('b',countRow,num(filtered.length)+tr(' events',' رویداد'))
 if(filtered.length&&!audit.demo)act(countRow,tr('Save CSV without IP','ذخیرهٔ CSV بدون IP'),()=>cmd('audit','export:'+JSON.stringify(filtered.map(r=>audit.rows.indexOf(r)))))
 for(let r of filtered.slice(0,logSize)){let row=el('div',list,'','logLine');let tag=el('span',row,types[r.type]||r.type,'eventTag')
 let info=el('div',row);el('b',info,r.site||'Velora').dir='ltr'
 el('small',info,new Date(r.stamp).toLocaleString(fa?'fa-IR':'en-GB')+' · '+r.sid)
 if(r.ip){el('small',info,showIP?r.ip:'•••.•••.•••.•••').dir='ltr';if(r.ipAt)el('small',info,tr('IP sample: ','زمان نمونهٔ IP ')+new Date(r.ipAt).toLocaleString(fa?'fa-IR':'en-GB'))}
 let end=el('div',row);if(r.seconds)el('b',end,spanTime(r.seconds));if(clicks(r)){el('small',end,num(clicks(r))+tr(' clicks',' کلیک'));el('small',end,[tr('Links ','پیوند ')+num(r.links),tr('Buttons ','دکمه ')+num(r.buttons),tr('Other ','سایر ')+num(r.other)].join(' · '))}}
 if(filtered.length>logSize)act(list,tr('More','بیشتر'),()=>{logSize+=50;draw()})
 }
 input.oninput=()=>{logFilter=input.value.trim().toLowerCase();draw()}
 choose(f,[['',tr('All events','همهٔ رویدادها')],...Object.entries(types)],logType,v=>{logType=v;draw()})
 let runs=[...new Set(rows.map(r=>r.sid))];if(!runs.includes(logSession))logSession=''
 choose(f,[['',tr('All sessions','همهٔ اجراها')],...runs.map(v=>[v,v])],logSession,v=>{logSession=v;draw()})
 act(f,showIP?tr('Mask IP','پنهان کردن IP'):tr('Show IP','نمایش IP'),()=>{showIP=!showIP;renderAudit()})
 el('small',p,tr('IPs show the most recent successful sample before the event, not necessarily the address at exit.','آی‌پی هر رویداد آخرین نمونهٔ موفق پیش از آن است و لزوماً آی‌پی دقیق لحظهٔ خروج نیست.'));draw()
}

function settingsAudit(p){
 let e=el('div',p,'','auditPrivacy')
 let enabled,clicks,ip,keep
 function toggle(title,desc,key){
 let r=el('label',e,'','pair'),a=el('div',r)
 el('b',a,title);el('small',a,desc);let input=inp(r,title,'','checkbox');input.checked=audit[key];input.disabled=audit.warning==='read'
 return input}
 enabled=toggle(tr('Activity log','ثبت فعالیت'),tr('This profile only. Stores domains, times, tab events and download starts, not full URLs.','فقط برای همین پروفایل. نام دامنه، زمان، رویدادهای تب و شروع دانلود ثبت می‌شوند، نه آدرس کامل.'))
 enabled.checked=audit.enabled
 clicks=toggle(tr('Count page clicks','شمارش کلیک در صفحه'),tr('Counts link, button and other clicks in the top page. No keystrokes, field values, or coordinates. Embedded frames may be missed.','کلیک پیوند، دکمه و سایر نقاط صفحهٔ اصلی را می‌شمارد. متن، مختصات و مقدار فرم‌ها ثبت نمی‌شود. قاب‌های توکار ممکن است شمرده نشوند.'),'clicks')
 ip=toggle(tr('Save public IP samples','ذخیرهٔ نمونهٔ آی‌پی عمومی'),tr('When enabled Velora contacts api64.ipify.org at startup and roughly every 30 minutes while this profile is active. No browsing history is sent.','با فعال‌سازی، ولورا هنگام شروع و حدود هر ۳۰ دقیقه برای پروفایل فعال به api64.ipify.org وصل می‌شود. سابقهٔ وب‌گردی ارسال نمی‌شود. این آدرس ممکن است با مسیر اتصال یک سایت فرق داشته باشد.'),'publicIP')
 function disabled(){ip.disabled=clicks.disabled=!enabled.checked}
 enabled.onchange=disabled;disabled()
 let rt=el('div',e,'','pair');el('b',rt,tr('Retention','مدت نگهداری'));keep=choose(rt,[1,7,30,90].map(x=>[x,num(x)+tr(' days',' روز')]),audit.days,()=>{})
 el('p',e,tr('Exclude domains and subdomains from new events (comma separated).','دامنه‌های مستثنا از ثبت بعدی، همراه زیردامنه‌ها، با ویرگول جدا شوند.'))
 let omit=el('textarea',e);omit.dir='ltr';omit.rows=2;omit.maxLength=1600;omit.value=audit.exclude;omit.placeholder='example.com, mail.example.org'
 let buttons=el('div',e,'','micro')
 let save=act(buttons,tr('Save preferences','ذخیرهٔ تنظیمات'),()=>{
 if(+keep.value<audit.days&&!confirm(tr('Older events will be removed. Continue?','رویدادهای قدیمی‌تر حذف می‌شوند. ادامه می‌دهید؟')))return
 let domains=omit.value.trim().split(/[ ,،\n]+/).filter(Boolean).map(s=>{try{return new URL('https://'+s).hostname}catch{return ''}})
 if(domains.includes(''))return toast(tr('Check the domains','دامنه‌ها را بررسی کنید'))
 auditPage=enabled.checked?0:2;cmd('audit','set:'+JSON.stringify({enabled:enabled.checked,clicks:clicks.checked,publicIP:ip.checked,days:+keep.value,exclude:domains.join(',')}))
 });save.className='primary';save.disabled=audit.warning==='read'
 if(audit.publicIP)act(buttons,tr('Check IP now','بررسی IP اکنون'),()=>cmd('audit','refresh')).disabled=audit.busy
 act(buttons,tr('Clear IPs','پاک کردن آی‌پی‌ها'),()=>cmd('audit','wipeIP'))
 act(buttons,tr('Delete log & stop','حذف گزارش و توقف'),()=>cmd('audit','wipe')).className='danger'
 el('small',e,tr('Up to 5,000 events per profile protected with Windows DPAPI for this Windows user. Anyone using this profile can view the log. This is separate from the existing history list.','حداکثر ۵۰۰۰ رویداد برای هر پروفایل با حفاظت حساب ویندوز ذخیره می‌شود. هرکس که به این پروفایل دسترسی دارد می‌تواند گزارش را ببیند. سابقهٔ معمول مرورگر جداست.'))
}
function renderAudit(){
 let p=$('insight');if(!p)return;p.replaceChildren()
 let top=el('div',p,'','auditTop')
 let st=el('span',top,audit.enabled?tr('Recording','در حال ثبت'):tr('Off','خاموش'),'auditState');st.classList.toggle('recording',audit.enabled)
 el('b',top,audit.demo?tr('Sample data','دادهٔ نمونه'):who().name)
 act(top,tr('Refresh','بازخوانی'),()=>cmd('audit','read'))
 segments(p,[[0,tr('Overview','نمای کلی')],[1,tr('Event log','گزارش رویدادها')],[2,tr('Controls','تنظیمات ثبت')]],auditPage,v=>{auditPage=v;showIP=false;renderAudit()})
 if(audit.warning)el('p',p,({read:tr('Cannot read this log','گزارش خوانده نشد'),write:tr('Save failed','ذخیره نشد'),network:tr('Public IP unavailable','استعلام آی‌پی ناموفق بود')})[audit.warning])
 if(auditPage===2)return settingsAudit(p)
 if(!audit.rows.length){let box=el('div',p,'','emptyAudit');box.innerHTML=svg(symbols[24]);el('h3',box,audit.enabled?tr('Ready to record','آمادهٔ ثبت فعالیت'):tr('Your activity stays private','ثبت فعالیت خاموش است'))
 el('p',box,tr('Start tracking to see future visits. We do not invent older clicks or IP addresses.','نمودارها پس از فعال‌سازی و مرور سایت‌ها شکل می‌گیرند. کلیک‌ها و آی‌پی‌های قبلی قابل بازیابی نیستند.'))
 act(box,tr('Recording settings','تنظیمات ثبت'),()=>{auditPage=2;renderAudit()}).className='primary';return}
 let controls=el('div',p,'','auditFilters');segments(controls,[1,7,30,90].map(v=>[v,v===1?tr('Today','امروز'):num(v)+tr(' days',' روز')]),reportDays,v=>{reportDays=v;renderAudit()})
 let domains=[...new Set(audit.rows.map(v=>v.site).filter(Boolean))].sort()
 if(!domains.includes(reportSite))reportSite=''
 choose(controls,[['',tr('All sites','تمام سایت‌ها')],...domains.map(v=>[v,v])],reportSite,v=>{reportSite=v;renderAudit()})
 let rows=filters(reportDays)
 if(auditPage===1)logView(p,rows);else{numberChart(p,rows);weekChart(p,rows)}
}
function weekChart(p,rows){
 let data=Array.from({length:7},()=>Array(24).fill(0))
 for(let r of rows){let d=new Date(r.stamp);data[(d.getDay()+1)%7][d.getHours()]+=chosenMetric==='hits'?clicks(r):chosenMetric==='seconds'?r.seconds:+(r.type==='visit')}
 let peak=Math.max(1,...data.flat()),box=panelBox(p,tr('Activity by weekday','نقشهٔ فعالیت هفتگی'),'weekGrid')
 for(let [i,line] of data.entries()){
 let row=el('div',box,'','heatLine');let name=new Date(2026,1,7+i).toLocaleDateString(fa?'fa-IR':'en-GB',{weekday:'short'})
 el('small',row,name)
 line.forEach((v,j)=>{let dot=el('span',row);dot.title=name+' · '+num(j)+':00 · '+metricItem(chosenMetric,v);dot.style.background=v?'rgba(75,158,253,'+(.19+.81*v/peak)+')':'#829ce41a'})
 }
 let axis=el('div',box,'','heatLine');el('small',axis);for(let i=0;i<24;i++)el('small',axis,i%4===0?num(i):'')
}
function requestAudit(){auditPage=0;showIP=false;reportSite=logSession=logType=logFilter='';audit={rows:[],days:30,exclude:''};$('insight').replaceChildren();cmd('audit','read')}
function testInsight(){
 let fresh=new Date().setHours(18,30,0,0),rows=[]
 for(let i=0;i<7;i++)for(let j=0;j<[6,10,5,14,9,17,12][i];j++)rows.push({site:['example.org','docs.example','music.example','mail.example','news.example'][j%5],type:'visit',links:j%3,buttons:j%4,other:j%2,stamp:fresh-(6-i)*86400000-1000*j*2550,seconds:18+j*6,sid:'demo',ip:''})
 audit={demo:true,enabled:true,rows,days:30,exclude:''};auditPage=0;renderAudit()
 return {total:summarize(rows).visits,charts:document.querySelectorAll('#insight .plot').length}
}
let firstChrome=false
function localizeTransfer(){
 $('heading').textContent=firstChrome?tr('Welcome to Velora','به ولورا خوش آمدید'):tr('Import','ورود اطلاعات')
 let p=$('transfer');p.dir=fa?'rtl':'ltr'
 p.querySelector('p').textContent=firstChrome?tr('Bring your bookmarks and history from Chrome?','نشانک‌ها و سابقهٔ کروم را به ولورا منتقل کنیم؟'):tr('Select a browser profile','پروفایل مرورگر را انتخاب کنید')
 $('bm').parentElement.firstChild.textContent=tr('Bookmarks','نشانک‌ها')
 $('hi').parentElement.firstChild.textContent=tr('History','سابقهٔ مرور')
 $('bring').textContent=tr('Import selected','انتقال موارد انتخابی')
 $('status').nextElementSibling.textContent=tr('Up to 5,000 bookmark URLs and 2,000 history URLs shared across Velora profiles. No folders, passwords, cookies or account sessions.','تا ۵٬۰۰۰ نشانی نشانک و ۲٬۰۰۰ نشانی سابقه به فهرست مشترک پروفایل‌ها اضافه می‌شود. پوشه‌ها، رمزها، کوکی‌ها و ورود به حساب‌ها منتقل نمی‌شوند.')
 if(!$('skipChrome')){
 let skip=el('button',p,tr('Not now','فعلاً نه'));skip.id='skipChrome';$('bring').after(skip);skip.onclick=()=>show('')
 $('bring').addEventListener('click',()=>{if($('bm').checked||$('hi').checked)skip.hidden=true})
 }
 $('skipChrome').hidden=!firstChrome
 $('bring').disabled=true
 $('source').replaceChildren()
 $('status').textContent=tr('Looking for profiles…','در حال جست‌وجوی پروفایل‌ها…')
}
function prepareChrome(data){
 if(!firstChrome)return
 firstChrome=false
 let index=data.findIndex(x=>/^Chrome\s+·/.test(x.name))
 if(index<0){$('transfer').querySelector('p').textContent=tr('No Chrome profile found. Choose another browser or skip.','پروفایل کروم پیدا نشد. مرورگر دیگری انتخاب کنید یا از این مرحله بگذرید.');return}
 $('source').selectedIndex=index;updateSource();$('hi').checked=!!data[index].hi
}
function transferIssue(problem){return problem&&fa?' برخی موارد منتقل نشدند. مرورگر مبدأ را ببندید و دوباره تلاش کنید.':problem||''}
chrome.webview.addEventListener('message',({data:{key}})=>{
 if(key==='welcome12'&&!ls.welcome12){firstChrome=true;show('transfer');ls.welcome12='1'}
})
function addonLogo(b,x){
 b.title=x.Name
 if(x.icon){let im=el('img',b);im.src=x.icon;im.width=22;im.height=22;im.alt=x.Name}
 else b.textContent=x.Name.slice(0,2)
}
function runAddon(x){
 if(!x.IsEnabled)return toast(tr('Enable the extension first','اول افزونه را فعال کنید'))
 if(x.popup)cmd('ext','open'+x.Id)
 else toast(tr('No popup. Reload the page for content scripts.','پنجره‌ای ثبت نشده است. صفحه را برای اجرای اسکریپت افزونه بازخوانی کنید.'))
}
for(let id of ['url','search']){
 let box=$(id),base='',choices=[],index=-1,shown=''
 box.autocomplete='off'
 function display(i){
 index=i;shown=i<0?base:choices[i].label
 box.value=shown;box.setSelectionRange(base.length,shown.length)
 }
 box.addEventListener('input',e=>{
 index=-1;choices=[];base=box.value
 if(!base.trim()||e.isComposing||e.inputType!=='insertText'||box.selectionStart!==base.length)return
 let q=base.toLowerCase(),seen=new Set()
 function offer(label,target){
 if(label.length>base.length&&label.toLowerCase().startsWith(q)&&!seen.has(label)){
 seen.add(label);choices.push({label:base+label.slice(base.length),target})}
 }
 let mode=Number(ls.guessMode||0)
 if(mode===2)return
 for(let key of mode===1?['typed']:['recent','saved','typed']){
 if(key!=='saved'&&!opt('remember',true))continue
 for(let s of JSON.parse(ls[key]||'[]')){
 if(choices.length>=12)break
 if(key==='typed'){offer(s,s);continue}
 if(!/^https?:\/\//i.test(s))continue
 let short=s.replace(/^https?:\/\//i,'')
 offer(s,s);offer(short,s);offer(short.replace(/^www\./i,''),s)
 }}
 if(!mode){
 for(let domain of commonSites)offer(domain,'https://'+domain+'/')
 for(let term of commonTerms)offer(term,term)
 }
 if(choices.length)display(0)
 })
 box.addEventListener('keydown',e=>{
 if(e.isComposing||index<0||box.value!==shown)return
 if(e.key==='Enter'){box.value=choices[index].target;index=-1;return}
 if(['Escape','ArrowDown','ArrowUp'].includes(e.key)){
 e.preventDefault();e.stopImmediatePropagation()
 display(e.key==='Escape'?-1:(index+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length)
 }
 },true)
 box.addEventListener('blur',()=>{index=-1})
}
const suggestTitle=tr('Suggestions','پیشنهادها')
pages.push(suggestTitle);symbols.push(symbols[6])
helpEN.push('Use arrow keys to cycle, Enter to accept, Escape to cancel.')
helpFA.push('با کلیدهای بالا و پایین پیشنهاد را تغییر دهید. Enter برای تأیید و Escape برای لغو است.')
function suggestionSettings(){
 let select=document.createElement('select')
 ;[tr('All','همهٔ پیشنهادها'),tr('Previous searches only','فقط جست‌وجوهای قبلی'),tr('Off','خاموش')].forEach(t=>select.add(new Option(t)))
 select.selectedIndex=Number(ls.guessMode||0)
 select.onchange=()=>ls.guessMode=select.selectedIndex
 setting(pages.indexOf(suggestTitle),tr('Both search fields','پیشنهاد در هر دو کادر جست‌وجو'),select,tr('All includes local popular sites and phrases, bookmarks and history.','حالت همه از فهرست محلی سایت‌ها و عبارت‌های رایج، نشانک‌ها و سابقه استفاده می‌کند.'))
 action(pages.indexOf(suggestTitle),tr('Typed searches','جست‌وجوهای تایپ‌شده'),tr('Clear','پاک کردن'),()=>{ls.typed='[]';toast(tr('Cleared','پاک شد'))})
}
const commonSites='google.com youtube.com instagram.com gmail.com github.com chatgpt.com telegram.org web.whatsapp.com wikipedia.org digikala.com aparat.com torob.com varzesh3.com divar.ir zoomit.ir microsoft.com reddit.com amazon.com netflix.com x.com linkedin.com pinterest.com canva.com translate.google.com maps.google.com drive.google.com yahoo.com bing.com duckduckgo.com stackoverflow.com spotify.com discord.com twitch.tv speedtest.net'.split(' ')
const commonTerms='آب و هوا|آب و هوای تهران|اخبار امروز|قیمت دلار|قیمت طلا|ترجمه گوگل|گوگل مپ|گوگل ترنسلیت|دانلود تلگرام|دانلود اینستاگرام|دانلود آهنگ|نتایج فوتبال|ساعت به وقت ایران|تقویم امروز|هوش مصنوعی|دیجی کالا|چت جی پی تی|یوتیوب|آپارات|اینستاگرام|تلگرام وب|واتساپ وب|ورزش سه|فیلم و سریال|weather today|google translate|google maps|google drive|google flights|youtube music|whatsapp web|speed test|news today|football scores|windows 11|free online games'.split('|')
const bookTool=toolsList.length
extraTool('Offline HTML','بایگانی HTML','Collect pages from this tab','چند صفحه از همین تب در یک فایل',10,()=>quickPanel(true))
function quickPanel(book=false){
 if(!$('drawer').hidden&&current==='actions'&&$('miniAddons')&&!book){show('');return}
 show('actions')
 $('heading').textContent=book?tr('Offline HTML','بایگانی HTML'):tr('Extensions','افزونه‌ها')
 let host=$('results');host.replaceChildren()
 let p=el('div',host);p.id='miniAddons';p.dir=fa?'rtl':'ltr'
 $('query').hidden=true
 function row(label,fn){return button(p,label,fn)}
 if(book){
 el('small',p,tr('Add each step before moving on. Saved locally until the tab closes.','قبل از رفتن به مرحلهٔ بعد، صفحه را اضافه کنید. مراحل تا بستن تب در حافظه می‌مانند.'))
 for(let [key,en,f] of [['one','Save current page','ذخیرهٔ همین صفحه'],['add','Add this step','افزودن این مرحله'],['save','Export collection','خروجی همهٔ مراحل'],['clear','Discard collection','پاک کردن مراحل']])row(tr(en,f),()=>{if(key!=='clear'||confirm(tr('Discard?','مراحل پاک شوند؟'))){show('');cmd('archive',key)}})
 cmd('archive','count')
 }else{
 for(let x of extList.filter(x=>x.IsEnabled)){
 let b=row('',()=>{show('');runAddon(x)});addonLogo(b,x);el('span',b,x.Name)
 }
 toolsList.forEach(([name,desc,path,fn],i)=>{if(isOn(i)){let b=row('',()=>{show('');fn()});b.innerHTML=svg(path);el('span',b,name)}})
 row(tr('Manage extensions','مدیریت افزونه‌ها'),()=>openSettings('Extensions'))
 }
}
