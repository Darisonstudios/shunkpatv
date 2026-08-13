const {useState,useEffect,useRef,useCallback} = React;

const LOGO_SRC = "assets/images/shunkpa-tv-logo.png";
const HERO_SRC = "assets/images/hero-image.jpg";

const CATEGORIES = ["Photography","Videography","Events","Podcast","Media Training"];
const SERVICES = ["Podcast Production","Event Coverage","Photography","Videography","Media Training","Other"];
const ADMIN_USER = "admin";
const ADMIN_PASS = "Shunkpa2026";

/* ---------- storage helpers ----------
   Uses window.storage when available (e.g. if this project is ever
   embedded back into a Claude artifact). When running standalone —
   opened directly in a browser, hosted on GitHub Pages, etc. —
   window.storage will not exist, so this falls back to localStorage
   with the same get/set interface. This keeps the app fully
   functional outside the Claude environment. */
const hasClaudeStorage = typeof window !== "undefined" && !!window.storage;

const localStorageShim = {
  async get(key){
    const raw = localStorage.getItem(key);
    if(raw === null) throw new Error("not found");
    return {key, value: raw};
  },
  async set(key, value){
    localStorage.setItem(key, value);
    return {key, value};
  }
};

const storage = hasClaudeStorage ? window.storage : localStorageShim;

async function loadKey(key, seed){
  try{
    const res = await storage.get(key, true);
    if(res && res.value) return JSON.parse(res.value);
    return seed;
  }catch(e){
    try{ await storage.set(key, JSON.stringify(seed), true); }catch(e2){}
    return seed;
  }
}
async function saveKey(key, value){
  try{ await storage.set(key, JSON.stringify(value), true); return true; }
  catch(e){ return false; }
}

/* ---------- seed content ---------- */
function seedPortfolio(){
  const grad = (a,b)=>`linear-gradient(135deg, ${a}, ${b})`;
  const items = [
    {id:"p1",title:"Damongo Heritage Festival",category:"Events",description:"Full-day multi-camera coverage of the annual Damongo heritage festival, capturing durbar processions, chieftaincy rites and community celebration.",coverImage:"",cover_gradient:grad("#E10011","#8a0009"),galleryImages:[],videoUrl:"",projectDate:"2026-02-14",location:"Damongo, Savannah Region",clientName:"Damongo Traditional Council",featured:true,published:true,sample:true},
    {id:"p2",title:"Voices of the North — Podcast Series",category:"Podcast",description:"An eight-episode audio-visual podcast series spotlighting entrepreneurs and community leaders across the Savannah Region.",coverImage:"",cover_gradient:grad("#008136","#004a1e"),galleryImages:[],videoUrl:"",projectDate:"2026-01-22",location:"Damongo Studio",clientName:"Savannah Youth Network",featured:true,published:true,sample:true},
    {id:"p3",title:"Larabanga Mosque Documentary Stills",category:"Photography",description:"Architectural and cultural photography series documenting one of West Africa's oldest mosques for a heritage tourism campaign.",coverImage:"",cover_gradient:grad("#FFBE00","#b98600"),galleryImages:[],videoUrl:"",projectDate:"2025-11-30",location:"Larabanga, Savannah Region",clientName:"Ghana Tourism Authority",featured:true,published:true,sample:true},
    {id:"p4",title:"Mole National Park Promo Film",category:"Videography",description:"A cinematic promotional short highlighting wildlife, guided safaris and eco-lodging at Mole National Park.",coverImage:"",cover_gradient:grad("#14110F","#3a332b"),galleryImages:[],videoUrl:"",projectDate:"2025-10-12",location:"Mole National Park",clientName:"Mole Motel",featured:true,published:true,sample:true},
    {id:"p5",title:"Presenter Bootcamp — Media Training",category:"Media Training",description:"A three-day intensive on-camera presenting and interview technique workshop for community radio presenters.",coverImage:"",cover_gradient:grad("#E10011","#FFBE00"),galleryImages:[],videoUrl:"",projectDate:"2025-09-05",location:"Damongo Studio",clientName:"Savannah Regional Radio",featured:true,published:true,sample:true},
    {id:"p6",title:"Chief's Palace Wedding",category:"Events",description:"Traditional and white wedding coverage blending documentary photography with cinematic same-day highlight editing.",coverImage:"",cover_gradient:grad("#008136","#FFBE00"),galleryImages:[],videoUrl:"",projectDate:"2025-08-18",location:"Damongo",clientName:"Private Client",featured:true,published:true,sample:true},
    {id:"p7",title:"Savannah Business Summit",category:"Events",description:"Corporate conference coverage including keynote sessions, panel discussion and delegate interviews.",coverImage:"",cover_gradient:grad("#3a332b","#14110F"),galleryImages:[],videoUrl:"",projectDate:"2025-07-02",location:"Damongo Conference Hall",clientName:"Savannah Regional Chamber",featured:false,published:true,sample:true},
    {id:"p8",title:"Portrait Series: Faces of Damongo",category:"Photography",description:"A studio and street portrait series celebrating everyday life and character across Damongo township.",coverImage:"",cover_gradient:grad("#FFBE00","#E10011"),galleryImages:[],videoUrl:"",projectDate:"2025-05-20",location:"Damongo",clientName:"Personal Project",featured:false,published:true,sample:true},
    {id:"p9",title:"Farmers Cooperative Brand Film",category:"Videography",description:"A short brand documentary telling the story of a shea butter farmers cooperative, from harvest to market.",coverImage:"",cover_gradient:grad("#004a1e","#008136"),galleryImages:[],videoUrl:"",projectDate:"2025-04-11",location:"Savannah Region",clientName:"Savannah Shea Cooperative",featured:false,published:true,sample:true},
  ];
  return items;
}

/* ---------- small icon set ---------- */
const Icon = {
  mic:(p)=>(<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10a7 7 0 0 0 14 0"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="8" y1="22" x2="16" y2="22"/></svg>),
  camera:(p)=>(<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>),
  video:(p)=>(<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><rect x="2" y="6" width="14" height="12" rx="1"/><path d="M16 10l6-3v10l-6-3z"/></svg>),
  users:(p)=>(<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><circle cx="17" cy="9" r="3"/><path d="M22 20c0-2.8-2-5-4.5-5.7"/></svg>),
  calendar:(p)=>(<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><rect x="3" y="5" width="18" height="16" rx="1"/><line x1="3" y1="10" x2="21" y2="10"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="16" y1="2" x2="16" y2="6"/></svg>),
  award:(p)=>(<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><circle cx="12" cy="8" r="6"/><path d="M8.5 13.5L6 22l6-3 6 3-2.5-8.5"/></svg>),
  gear:(p)=>(<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><circle cx="12" cy="12" r="3.2"/><path d="M19 12a7 7 0 0 0-.13-1.3l2-1.5-2-3.4-2.3.9a7.2 7.2 0 0 0-2.2-1.3L14 3h-4l-.37 2.4a7.2 7.2 0 0 0-2.2 1.3l-2.3-.9-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .43.05.86.13 1.3l-2 1.5 2 3.4 2.3-.9c.65.56 1.4 1 2.2 1.3L10 21h4l.37-2.4c.8-.3 1.55-.74 2.2-1.3l2.3.9 2-3.4-2-1.5c.08-.44.13-.87.13-1.3z"/></svg>),
  pin:(p)=>(<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M12 22s7-6.6 7-12a7 7 0 1 0-14 0c0 5.4 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>),
  truck:(p)=>(<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M3 6h11v9H3z"/><path d="M14 10h4l3 3v2h-7"/><circle cx="7" cy="18" r="1.6"/><circle cx="18" cy="18" r="1.6"/></svg>),
  check:(p)=>(<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="3" {...p}><polyline points="20 6 9 17 4 12"/></svg>),
  phone:(p)=>(<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .3 2 .7 3a2 2 0 0 1-.4 2.1L8 10.3a16 16 0 0 0 6 6l1.5-1.4a2 2 0 0 1 2.1-.4c1 .3 2 .5 3 .7a2 2 0 0 1 1.4 2.7z"/></svg>),
  mail:(p)=>(<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" {...p}><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 6 10 7 10-7"/></svg>),
  dash:(p)=>(<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" {...p}><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>),
  folder:(p)=>(<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M3 6a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6z"/></svg>),
  inbox:(p)=>(<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.4 5h13.2L22 12v6a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-6z"/></svg>),
  settings:(p)=>Icon.gear(p),
  logout:(p)=>(<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>),
  edit:(p)=>(<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>),
  trash:(p)=>(<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" {...p}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>),
  eye:(p)=>(<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" {...p}><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>),
  close:(p)=>(<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.4" {...p}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>),
  upload:(p)=>(<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" {...p}><path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/></svg>),
  whatsapp:(p)=>(<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" {...p}><path d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.5A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .9.9-2.9-.2-.3A8 8 0 1 1 12 20zm4.4-5.9c-.2-.1-1.4-.7-1.6-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.7.9-.1.2-.3.2-.5.1-.2-.1-1-.4-1.9-1.2-.7-.6-1.2-1.4-1.3-1.6-.1-.2 0-.4.1-.5l.4-.4c.1-.1.2-.3.2-.4.1-.1 0-.3 0-.4 0-.1-.5-1.3-.7-1.8-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.4c.1.2 1.6 2.4 3.8 3.4.5.2 1 .4 1.3.5.5.2 1 .1 1.4.1.4-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1-.1-.1-.2-.2-.4-.3z"/></svg>),
  fb:(p)=>(<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" {...p}><path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.2c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z"/></svg>),
  ig:(p)=>(<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" {...p}><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>),
  yt:(p)=>(<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" {...p}><path d="M23 12s0-3.5-.4-5a2.8 2.8 0 0 0-2-2C17.9 4.5 12 4.5 12 4.5s-5.9 0-8.6.5a2.8 2.8 0 0 0-2 2C1 8.5 1 12 1 12s0 3.5.4 5a2.8 2.8 0 0 0 2 2c2.7.5 8.6.5 8.6.5s5.9 0 8.6-.5a2.8 2.8 0 0 0 2-2c.4-1.5.4-5 .4-5zM9.8 15.5v-7l6 3.5z"/></svg>),
  play:(p)=>(<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" {...p}><polygon points="6 3 20 12 6 21"/></svg>),
};

/* ---------- Toast ---------- */
function useToast(){
  const [toast,setToast] = useState(null);
  const show = useCallback((msg,type)=>{
    setToast({msg,type:type||"ok"});
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(()=>setToast(null),3200);
  },[]);
  return [toast,show];
}

/* ---------- Navbar ---------- */
function Navbar({page,go}){
  const [scrolled,setScrolled] = useState(false);
  const [open,setOpen] = useState(false);
  useEffect(()=>{
    const onScroll = ()=>setScrolled(window.scrollY>10);
    window.addEventListener("scroll",onScroll);
    return ()=>window.removeEventListener("scroll",onScroll);
  },[]);
  const links = [["home","Home"],["portfolio","Portfolio"],["about","About"],["contact","Contact"]];
  const navigate = (p)=>{go(p);setOpen(false);window.scrollTo(0,0);};
  return (
    <div className={"navbar"+(scrolled?" scrolled":"")}>
      <div className="container nav-inner">
        <a className="nav-logo" href="#" onClick={(e)=>{e.preventDefault();navigate("home");}}>
          <img src={LOGO_SRC} alt="Shunkpa TV logo" />
        </a>
        <div className="nav-links">
          {links.map(([id,label])=>(
            <a key={id} className={"nav-link"+(page===id?" active":"")} href="#" onClick={(e)=>{e.preventDefault();navigate(id);}}>{label}</a>
          ))}
        </div>
        <div className="nav-actions">
          <button className="btn btn-primary btn-sm" onClick={()=>navigate("booking")}>Book Now</button>
        </div>
        <button className="hamburger" onClick={()=>setOpen(!open)} aria-label="Menu">
          <span style={open?{transform:"translateY(8px) rotate(45deg)"}:{}}></span>
          <span style={open?{opacity:0}:{}}></span>
          <span style={open?{transform:"translateY(-8px) rotate(-45deg)"}:{}}></span>
        </button>
      </div>
      <div className={"mobile-menu"+(open?" open":"")}>
        {links.map(([id,label])=>(
          <a key={id} className="mobile-link" href="#" onClick={(e)=>{e.preventDefault();navigate(id);}}>{label}</a>
        ))}
        <a className="mobile-link" style={{color:"var(--red)"}} href="#" onClick={(e)=>{e.preventDefault();navigate("booking");}}>Book Now</a>
      </div>
    </div>
  );
}

/* ---------- Footer ---------- */
function Footer({go}){
  const navigate=(p)=>{go(p);window.scrollTo(0,0);};
  return (
    <footer>
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-logo"><img src={LOGO_SRC} alt="Shunkpa TV"/></div>
            <div className="footer-tag">Capturing Moments. Telling Stories. Creating Impact.</div>
            <div className="social-row">
              <a className="social-icon" href="#" onClick={(e)=>e.preventDefault()} aria-label="Facebook"><Icon.fb/></a>
              <a className="social-icon" href="#" onClick={(e)=>e.preventDefault()} aria-label="Instagram"><Icon.ig/></a>
              <a className="social-icon" href="#" onClick={(e)=>e.preventDefault()} aria-label="YouTube"><Icon.yt/></a>
              <a className="social-icon" href="#" onClick={(e)=>e.preventDefault()} aria-label="WhatsApp"><Icon.whatsapp/></a>
            </div>
          </div>
          <div className="footer-col">
            <h4>Quick Links</h4>
            <a href="#" onClick={(e)=>{e.preventDefault();navigate("home");}}>Home</a>
            <a href="#" onClick={(e)=>{e.preventDefault();navigate("portfolio");}}>Portfolio</a>
            <a href="#" onClick={(e)=>{e.preventDefault();navigate("about");}}>About</a>
            <a href="#" onClick={(e)=>{e.preventDefault();navigate("contact");}}>Contact</a>
            <a href="#" onClick={(e)=>{e.preventDefault();navigate("booking");}}>Book Now</a>
          </div>
          <div className="footer-col">
            <h4>Services</h4>
            <p>Podcast Production</p>
            <p>Event Coverage</p>
            <p>Photography</p>
            <p>Videography</p>
            <p>Media Training</p>
          </div>
          <div className="footer-col">
            <h4>Contact</h4>
            <p>Damongo, Savannah Region, Ghana</p>
            <p>+233 54 440 0049</p>
            <p>Service area: Nationwide</p>
          </div>
        </div>
        <div className="footer-bottom">© 2026 Shunkpa TV. All Rights Reserved.</div>
      </div>
    </footer>
  );
}

/* ---------- Service card data ---------- */
const SERVICE_LIST = [
  {icon:"mic",title:"Podcast Production",desc:"Professional podcast recording, production, editing and visual content creation."},
  {icon:"users",title:"Event Coverage",desc:"Professional coverage of weddings, conferences, festivals, corporate events, launches and other occasions."},
  {icon:"camera",title:"Photography",desc:"Creative and professional photography for events, portraits, brands and special occasions."},
  {icon:"video",title:"Videography",desc:"High-quality video production, event films, promotional videos and visual storytelling."},
  {icon:"award",title:"Media Training",desc:"Practical media training for individuals, organizations, presenters and professionals."},
];

const WHY_LIST = [
  {title:"Professional Media Production",desc:"Broadcast-grade equipment and workflows on every shoot, big or small."},
  {title:"Creative Storytelling",desc:"We build a narrative around every project, not just point-and-shoot coverage."},
  {title:"Modern Equipment",desc:"Up-to-date cameras, audio gear and editing tools for a polished final product."},
  {title:"Experienced Team",desc:"A crew that has covered festivals, weddings, summits and studio productions."},
  {title:"Nationwide Service",desc:"Based in Damongo, available for bookings anywhere in Ghana."},
  {title:"Reliable Delivery",desc:"Clear timelines and dependable turnaround on every deliverable."},
];

/* ---------- Portfolio card ---------- */
function PortfolioCard({item,onOpen}){
  return (
    <div className="pf-card" onClick={()=>onOpen(item)}>
      <div className="pf-thumb" style={!item.coverImage?{background:item.cover_gradient||"linear-gradient(135deg,#E10011,#008136)"}:{}}>
        {item.coverImage ? <img src={item.coverImage} loading="lazy" alt={item.title}/> : null}
        <div className="pf-cat-tag">{item.category}</div>
        {item.featured && <div className="pf-featured-badge"><span className="dot"></span>Featured</div>}
      </div>
      <div className="pf-body">
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <div className="pf-meta">
          {item.location && <span>{item.location}</span>}
          {item.projectDate && <span>{item.projectDate}</span>}
        </div>
      </div>
    </div>
  );
}

/* ---------- Project modal ---------- */
function ProjectModal({item,onClose}){
  if(!item) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e)=>e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}><Icon.close/></button>
        <div className="modal-hero-img" style={!item.coverImage?{background:item.cover_gradient||"linear-gradient(135deg,#E10011,#008136)",display:"flex",alignItems:"center",justifyContent:"center"}:{}}>
          {item.coverImage ? <img src={item.coverImage} style={{width:"100%",height:"100%",objectFit:"cover"}} alt={item.title}/> :
            <span style={{color:"rgba(255,255,255,0.7)",fontFamily:"Anton",fontSize:22,letterSpacing:1}}>SHUNKPA TV</span>}
        </div>
        {item.galleryImages && item.galleryImages.length>0 &&
          <div className="modal-gallery">
            {item.galleryImages.map((g,i)=>(<img key={i} src={g} alt={item.title+" gallery "+i}/>))}
          </div>
        }
        <div className="modal-content">
          <div className="pf-cat-tag">{item.category}</div>
          <h2>{item.title}</h2>
          <p className="desc">{item.description}</p>
          {item.videoUrl && (
            <a href={item.videoUrl} target="_blank" rel="noopener noreferrer" className="btn btn-dark btn-sm" style={{marginBottom:24}}>
              <Icon.play/> Watch Video
            </a>
          )}
          <div className="modal-meta-grid">
            <div><div className="m-lbl">Client / Project</div><div className="m-val">{item.clientName||"—"}</div></div>
            <div><div className="m-lbl">Location</div><div className="m-val">{item.location||"—"}</div></div>
            <div><div className="m-lbl">Date</div><div className="m-val">{item.projectDate||"—"}</div></div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- Home Page ---------- */
function HomePage({go,portfolio,openProject}){
  const featured = portfolio.filter(p=>p.published && p.featured).slice(0,6);
  const display = featured.length>0 ? featured : portfolio.filter(p=>p.published).slice(0,6);
  return (
    <div>
      <div className="hero" style={{backgroundImage:`url(${HERO_SRC})`}}>
        <div className="container hero-content">
          <div className="hero-bars"><span></span><span></span><span></span></div>
          <h1>Shunkpa TV</h1>
          <div className="hero-tagline">Capturing Moments. Telling Stories. Creating Impact.</div>
          <p className="hero-sub">Professional podcast production, event coverage, photography, videography and media training — serving clients across Ghana.</p>
          <div className="hero-cta">
            <button className="btn btn-primary" onClick={()=>{go("booking");window.scrollTo(0,0);}}>Book Our Services</button>
            <button className="btn btn-outline" onClick={()=>{go("portfolio");window.scrollTo(0,0);}}>View Our Portfolio</button>
          </div>
        </div>
      </div>

      <section>
        <div className="container">
          <div className="section-head center">
            <div className="eyebrow" style={{justifyContent:"center"}}><span className="bars"><span></span><span></span><span></span></span>What We Do</div>
            <h2>Our Services</h2>
            <p>From first frame to final cut, Shunkpa TV covers every part of the story.</p>
          </div>
          <div className="grid-5">
            {SERVICE_LIST.map((s,i)=>{
              const I = Icon[s.icon];
              return (
                <div className="service-card" key={i}>
                  <div className="service-icon"><I/></div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-alt">
        <div className="container">
          <div className="section-head" style={{display:"flex",justifyContent:"space-between",alignItems:"flex-end",flexWrap:"wrap",gap:20}}>
            <div>
              <div className="eyebrow"><span className="bars"><span></span><span></span><span></span></span>Recent Work</div>
              <h2>Our Latest Work</h2>
            </div>
            <button className="btn btn-ghost" onClick={()=>{go("portfolio");window.scrollTo(0,0);}}>View All Projects</button>
          </div>
          {display.length>0 ? (
            <div className="grid-3">
              {display.map(item=>(<PortfolioCard key={item.id} item={item} onOpen={openProject}/>))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>No projects yet</h3>
              <p>Published portfolio work will appear here once added from the Admin Dashboard.</p>
            </div>
          )}
        </div>
      </section>

      <section>
        <div className="container">
          <div className="section-head center">
            <div className="eyebrow" style={{justifyContent:"center"}}><span className="bars"><span></span><span></span><span></span></span>The Shunkpa Difference</div>
            <h2>Why Choose Shunkpa TV?</h2>
          </div>
          <div className="grid-3-why">
            {WHY_LIST.map((w,i)=>(
              <div className="why-item" key={i}>
                <div className="num">{String(i+1).padStart(2,"0")}</div>
                <h3>{w.title}</h3>
                <p>{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="cta-band">
        <div className="container">
          <div className="eyebrow" style={{color:"rgba(255,255,255,0.5)"}}><span className="bars"><span></span><span></span><span></span></span>Ready When You Are</div>
          <h2>Let's Tell Your Story</h2>
          <p>From unforgettable events to powerful visual stories, Shunkpa TV is ready to bring your vision to life.</p>
          <button className="btn btn-gold" onClick={()=>{go("booking");window.scrollTo(0,0);}}>Book Shunkpa TV</button>
        </div>
      </div>
    </div>
  );
}

/* ---------- Portfolio Page ---------- */
function PortfolioPage({portfolio,openProject,loading}){
  const [filter,setFilter] = useState("All");
  const published = portfolio.filter(p=>p.published);
  const filtered = filter==="All" ? published : published.filter(p=>p.category===filter);
  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div className="eyebrow" style={{color:"rgba(255,255,255,0.6)"}}><span className="bars"><span></span><span></span><span></span></span>Portfolio</div>
          <h1>Our Portfolio</h1>
          <p>Explore some of our recent work and creative productions.</p>
        </div>
      </div>
      <section>
        <div className="container">
          <div className="filter-bar">
            {["All",...CATEGORIES].map(c=>(
              <button key={c} className={"filter-pill"+(filter===c?" active":"")} onClick={()=>setFilter(c)}>{c}</button>
            ))}
          </div>
          {loading ? (
            <div className="grid-3">
              {[1,2,3,4,5,6].map(i=>(<div key={i} className="skeleton" style={{aspectRatio:"4/3.4"}}></div>))}
            </div>
          ) : filtered.length>0 ? (
            <div className="grid-3">
              {filtered.map(item=>(<PortfolioCard key={item.id} item={item} onOpen={openProject}/>))}
            </div>
          ) : (
            <div className="empty-state">
              <h3>Nothing here yet</h3>
              <p>No published projects in this category. Try another filter or check back soon.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

/* ---------- About Page ---------- */
function AboutPage(){
  const beliefs = [
    {c:"r",t:"Professionalism",d:"Every engagement is handled with punctuality, care and a clear process."},
    {c:"g",t:"Creativity",d:"We look for the angle, the moment and the story others might miss."},
    {c:"gr",t:"Storytelling",d:"Every piece of work is built around a narrative, not just footage."},
    {c:"r",t:"Quality",d:"From capture to final export, we hold every deliverable to a high standard."},
    {c:"g",t:"Customer Satisfaction",d:"We listen first, then build coverage plans around what matters to our clients."},
  ];
  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div className="eyebrow" style={{color:"rgba(255,255,255,0.6)"}}><span className="bars"><span></span><span></span><span></span></span>About Us</div>
          <h1>About Shunkpa TV</h1>
          <p>Shunkpa TV is a media company based in Damongo, Savannah Region, Ghana, providing professional media services to clients nationwide.</p>
        </div>
      </div>
      <section>
        <div className="container about-grid">
          <div>
            <div className="about-block">
              <h3>Our Mission</h3>
              <p>To capture the moments that matter and tell them with honesty, craft and creativity — giving every client, community and event in Ghana a story worth remembering.</p>
            </div>
            <div className="about-block">
              <h3>Our Vision</h3>
              <p>To be Ghana's most trusted media production house, known nationwide for quality visual storytelling that starts right here in Damongo, Savannah Region.</p>
            </div>
            <div className="about-block">
              <h3>What We Believe</h3>
              <p>Great media work is built on preparation, respect for the people in front of the lens, and a commitment to delivering work our clients are proud to share.</p>
            </div>
          </div>
          <div>
            {beliefs.map((b,i)=>(
              <div className="belief-row" key={i}>
                <div className={"belief-chip "+b.c}></div>
                <div><h4>{b.t}</h4><p>{b.d}</p></div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---------- Contact Page ---------- */
function ContactPage({go}){
  const [form,setForm] = useState({name:"",email:"",phone:"",subject:"",message:""});
  const [sent,setSent] = useState(false);
  const submit = (e)=>{
    e.preventDefault();
    if(!form.name || !form.email || !form.message) return;
    setSent(true);
  };
  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div className="eyebrow" style={{color:"rgba(255,255,255,0.6)"}}><span className="bars"><span></span><span></span><span></span></span>Get In Touch</div>
          <h1>Contact Shunkpa TV</h1>
          <p>Nationwide coverage, based in Damongo. Reach out and let's talk about your project.</p>
        </div>
      </div>
      <section>
        <div className="container contact-grid">
          <div>
            <div className="contact-info-card">
              <h3>Shunkpa TV</h3>
              <div className="info-row"><div className="lbl">Location</div><div className="val">Damongo, Savannah Region, Ghana</div></div>
              <div className="info-row"><div className="lbl">Service Area</div><div className="val">Nationwide across Ghana</div></div>
              <div className="info-row"><div className="lbl">Phone</div><div className="val">+233 54 440 0049</div></div>
              <div className="map-box">Map location — Damongo, Savannah Region</div>
            </div>
            <div style={{display:"flex",gap:12,marginTop:20,flexWrap:"wrap"}}>
              <a className="btn btn-dark" href="tel:+233544400049"><Icon.phone/> Call Now</a>
              <button className="btn btn-primary" onClick={()=>go("booking")}>Book Now</button>
            </div>
          </div>
          <div>
            {sent ? (
              <div className="success-box">
                <div className="check"><Icon.check/></div>
                <h3>Message Sent</h3>
                <p>Thanks for reaching out — the Shunkpa TV team will get back to you shortly.</p>
              </div>
            ) : (
              <form className="form-card" onSubmit={submit}>
                <div className="form-row">
                  <div className="field"><label>Name <span className="req">*</span></label>
                    <input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your full name"/>
                  </div>
                  <div className="field"><label>Email <span className="req">*</span></label>
                    <input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@email.com"/>
                  </div>
                </div>
                <div className="form-row">
                  <div className="field"><label>Phone</label>
                    <input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="+233 ..."/>
                  </div>
                  <div className="field"><label>Subject</label>
                    <input value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} placeholder="What's this about?"/>
                  </div>
                </div>
                <div className="field"><label>Message <span className="req">*</span></label>
                  <textarea required value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Tell us about your project..."/>
                </div>
                <button className="btn btn-primary btn-block" type="submit">Send Message</button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---------- Booking Page ---------- */
function BookingPage({addBooking,toast}){
  const [form,setForm] = useState({fullName:"",phone:"",email:"",service:SERVICES[0],projectDate:"",location:"",duration:"",message:"",preferredContact:"Phone"});
  const [sent,setSent] = useState(false);
  const [submitting,setSubmitting] = useState(false);
  const upd = (k,v)=>setForm({...form,[k]:v});
  const submit = async (e)=>{
    e.preventDefault();
    if(!form.fullName || !form.phone || !form.email || !form.projectDate){ toast("Please fill in all required fields.","error"); return; }
    setSubmitting(true);
    const ok = await addBooking({...form});
    setSubmitting(false);
    if(ok){ setSent(true); } else { toast("Something went wrong. Please try again.","error"); }
  };
  return (
    <div>
      <div className="page-header">
        <div className="container">
          <div className="eyebrow" style={{color:"rgba(255,255,255,0.6)"}}><span className="bars"><span></span><span></span><span></span></span>Booking</div>
          <h1>Book Shunkpa TV</h1>
          <p>Tell us about your project and our team will confirm availability and details.</p>
        </div>
      </div>
      <section>
        <div className="container" style={{maxWidth:760}}>
          {sent ? (
            <div className="success-box">
              <div className="check"><Icon.check/></div>
              <h3>Booking Request Received</h3>
              <p>Thank you for booking Shunkpa TV. Your request has been received. Our team will contact you shortly.</p>
            </div>
          ) : (
            <form className="form-card" onSubmit={submit}>
              <div className="form-row">
                <div className="field"><label>Full Name <span className="req">*</span></label>
                  <input required value={form.fullName} onChange={e=>upd("fullName",e.target.value)} placeholder="Your full name"/>
                </div>
                <div className="field"><label>Phone Number <span className="req">*</span></label>
                  <input required value={form.phone} onChange={e=>upd("phone",e.target.value)} placeholder="+233 ..."/>
                </div>
              </div>
              <div className="form-row">
                <div className="field"><label>Email Address <span className="req">*</span></label>
                  <input required type="email" value={form.email} onChange={e=>upd("email",e.target.value)} placeholder="you@email.com"/>
                </div>
                <div className="field"><label>Service Required <span className="req">*</span></label>
                  <select value={form.service} onChange={e=>upd("service",e.target.value)}>
                    {SERVICES.map(s=>(<option key={s} value={s}>{s}</option>))}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="field"><label>Event / Project Date <span className="req">*</span></label>
                  <input required type="date" value={form.projectDate} onChange={e=>upd("projectDate",e.target.value)}/>
                </div>
                <div className="field"><label>Event / Project Location</label>
                  <input value={form.location} onChange={e=>upd("location",e.target.value)} placeholder="Venue / town"/>
                </div>
              </div>
              <div className="field"><label>Estimated Duration</label>
                <input value={form.duration} onChange={e=>upd("duration",e.target.value)} placeholder="e.g. Half day, Full day, 2 days"/>
              </div>
              <div className="field"><label>Additional Details</label>
                <textarea value={form.message} onChange={e=>upd("message",e.target.value)} placeholder="Anything else we should know?"/>
              </div>
              <div className="field">
                <label>Preferred Contact Method</label>
                <div className="radio-group">
                  {["Phone","WhatsApp","Email"].map(m=>(
                    <div key={m} className={"radio-pill"+(form.preferredContact===m?" active":"")} onClick={()=>upd("preferredContact",m)}>{m}</div>
                  ))}
                </div>
              </div>
              <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>{submitting?"Submitting...":"Submit Booking Request"}</button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

/* ---------- Admin Login ---------- */
function AdminLogin({onLogin}){
  const [u,setU] = useState("");
  const [p,setP] = useState("");
  const [err,setErr] = useState("");
  const submit = (e)=>{
    e.preventDefault();
    if(u===ADMIN_USER && p===ADMIN_PASS){ setErr(""); onLogin(); }
    else setErr("Invalid username or password.");
  };
  return (
    <div className="login-shell">
      <div className="login-card">
        <img src={LOGO_SRC} alt="Shunkpa TV"/>
        <h2>Admin Login</h2>
        <p className="sub">Sign in to manage portfolio and bookings.</p>
        {err && <div className="login-error">{err}</div>}
        <form onSubmit={submit}>
          <div className="field"><label>Username</label>
            <input value={u} onChange={e=>setU(e.target.value)} placeholder="admin" autoFocus/>
          </div>
          <div className="field"><label>Password</label>
            <input type="password" value={p} onChange={e=>setP(e.target.value)} placeholder="••••••••"/>
          </div>
          <button className="btn btn-primary btn-block" type="submit">Log In</button>
        </form>
        <div className="demo-note">
          <strong>Demo credentials</strong> — Username: <code>admin</code> · Password: <code>Shunkpa2026</code><br/>
          This is a front-end demo login. A production build needs real server-side authentication.
        </div>
      </div>
    </div>
  );
}

/* ---------- Image Upload Zone ---------- */
function ImageUploadZone({multiple,onFiles,label}){
  const [drag,setDrag] = useState(false);
  const inputRef = useRef();
  const handleFiles = (fileList)=>{
    const files = Array.from(fileList).filter(f=>f.type.startsWith("image/"));
    if(files.length===0) return;
    const readers = files.map(f=>new Promise((res)=>{
      const r = new FileReader();
      r.onload = ()=>res(r.result);
      r.readAsDataURL(f);
    }));
    Promise.all(readers).then(onFiles);
  };
  return (
    <div
      className={"upload-zone"+(drag?" drag":"")}
      onClick={()=>inputRef.current.click()}
      onDragOver={(e)=>{e.preventDefault();setDrag(true);}}
      onDragLeave={()=>setDrag(false)}
      onDrop={(e)=>{e.preventDefault();setDrag(false);handleFiles(e.dataTransfer.files);}}
    >
      <Icon.upload/>
      <p><strong>{label||"Click to upload"}</strong> or drag and drop {multiple?"images":"an image"} here</p>
      <input ref={inputRef} type="file" accept="image/*" multiple={multiple} style={{display:"none"}} onChange={(e)=>{handleFiles(e.target.files);e.target.value="";}}/>
    </div>
  );
}

/* ---------- Portfolio Form (Admin) ---------- */
function emptyProject(){
  return {id:null,title:"",description:"",category:CATEGORIES[0],coverImage:"",galleryImages:[],videoUrl:"",projectDate:"",location:"",clientName:"",featured:false,published:true};
}
function PortfolioForm({initial,onSave,onCancel}){
  const [f,setF] = useState(initial||emptyProject());
  const upd = (k,v)=>setF({...f,[k]:v});
  const submit = (e)=>{
    e.preventDefault();
    if(!f.title || !f.description){ return; }
    onSave(f);
  };
  return (
    <form className="form-card" onSubmit={submit} style={{marginBottom:30}}>
      <div className="form-row">
        <div className="field"><label>Project Title <span className="req">*</span></label>
          <input required value={f.title} onChange={e=>upd("title",e.target.value)} placeholder="e.g. Damongo Heritage Festival"/>
        </div>
        <div className="field"><label>Category</label>
          <select value={f.category} onChange={e=>upd("category",e.target.value)}>
            {CATEGORIES.map(c=>(<option key={c} value={c}>{c}</option>))}
          </select>
        </div>
      </div>
      <div className="field"><label>Description <span className="req">*</span></label>
        <textarea required value={f.description} onChange={e=>upd("description",e.target.value)} placeholder="Short description of the project"/>
      </div>
      <div className="form-row">
        <div className="field"><label>Project / Event Date</label>
          <input type="date" value={f.projectDate} onChange={e=>upd("projectDate",e.target.value)}/>
        </div>
        <div className="field"><label>Location</label>
          <input value={f.location} onChange={e=>upd("location",e.target.value)} placeholder="e.g. Damongo"/>
        </div>
      </div>
      <div className="form-row">
        <div className="field"><label>Client / Project Name</label>
          <input value={f.clientName} onChange={e=>upd("clientName",e.target.value)} placeholder="Client name"/>
        </div>
        <div className="field"><label>Video URL</label>
          <input value={f.videoUrl} onChange={e=>upd("videoUrl",e.target.value)} placeholder="https://youtube.com/..."/>
        </div>
      </div>

      <div className="field">
        <label>Cover Image</label>
        {f.coverImage ? (
          <div className="img-preview-row">
            <div className="img-preview"><img src={f.coverImage} alt="cover"/><button type="button" onClick={()=>upd("coverImage","")}>×</button></div>
          </div>
        ) : (
          <ImageUploadZone label="Upload cover image" onFiles={(imgs)=>upd("coverImage",imgs[0])}/>
        )}
      </div>

      <div className="field">
        <label>Gallery Images</label>
        <ImageUploadZone multiple label="Upload gallery images" onFiles={(imgs)=>upd("galleryImages",[...f.galleryImages,...imgs])}/>
        {f.galleryImages.length>0 &&
          <div className="img-preview-row">
            {f.galleryImages.map((g,i)=>(
              <div className="img-preview" key={i}>
                <img src={g} alt={"gallery "+i}/>
                <button type="button" onClick={()=>upd("galleryImages",f.galleryImages.filter((_,idx)=>idx!==i))}>×</button>
              </div>
            ))}
          </div>
        }
      </div>

      <div className="form-row">
        <div className="checkbox-row">
          <input type="checkbox" id="featured" checked={f.featured} onChange={e=>upd("featured",e.target.checked)}/>
          <label htmlFor="featured" style={{textTransform:"none",fontWeight:600,fontSize:14}}>Mark as Featured</label>
        </div>
        <div className="checkbox-row">
          <input type="checkbox" id="published" checked={f.published} onChange={e=>upd("published",e.target.checked)}/>
          <label htmlFor="published" style={{textTransform:"none",fontWeight:600,fontSize:14}}>Published (visible on site)</label>
        </div>
      </div>

      <div style={{display:"flex",gap:12,marginTop:10}}>
        <button className="btn btn-primary" type="submit">{f.id?"Save Changes":"Add Project"}</button>
        <button className="btn btn-ghost" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

/* ---------- Admin Dashboard ---------- */
function AdminDashboard({portfolio,setPortfolio,bookings,setBookings,onLogout,toast,persist}){
  const [tab,setTab] = useState("overview");
  const [showForm,setShowForm] = useState(false);
  const [editing,setEditing] = useState(null);

  const savePortfolio = async (list)=>{
    setPortfolio(list);
    const ok = await persist.savePortfolio(list);
    if(!ok) toast("Saved locally — sync to storage failed.","error");
  };
  const saveBookings = async (list)=>{
    setBookings(list);
    const ok = await persist.saveBookings(list);
    if(!ok) toast("Saved locally — sync to storage failed.","error");
  };

  const addOrUpdate = (proj)=>{
    let list;
    if(proj.id){
      list = portfolio.map(p=>p.id===proj.id?proj:p);
      toast("Project updated.");
    }else{
      list = [{...proj,id:"pf_"+Date.now()},...portfolio];
      toast("Project added.");
    }
    savePortfolio(list);
    setShowForm(false);
    setEditing(null);
  };
  const deleteProject = (id)=>{
    if(!window.confirm("Delete this project? This can't be undone.")) return;
    savePortfolio(portfolio.filter(p=>p.id!==id));
    toast("Project deleted.");
  };
  const togglePublish = (id)=>{
    savePortfolio(portfolio.map(p=>p.id===id?{...p,published:!p.published}:p));
  };
  const updateBookingStatus = (id,status)=>{
    saveBookings(bookings.map(b=>b.id===id?{...b,status}:b));
    toast("Booking status updated.");
  };
  const deleteBooking = (id)=>{
    if(!window.confirm("Delete this booking request?")) return;
    saveBookings(bookings.filter(b=>b.id!==id));
    toast("Booking deleted.");
  };

  const total = bookings.length;
  const newCount = bookings.filter(b=>b.status==="New").length;
  const confirmedCount = bookings.filter(b=>b.status==="Confirmed").length;
  const completedCount = bookings.filter(b=>b.status==="Completed").length;

  const navItems = [
    ["overview","Dashboard","dash"],
    ["portfolio","Portfolio","folder"],
    ["bookings","Bookings","inbox"],
    ["settings","Settings","settings"],
  ];

  return (
    <div className="admin-shell">
      <div className="admin-sidebar">
        <div className="logo-wrap"><img src={LOGO_SRC} alt="Shunkpa TV"/></div>
        {navItems.map(([id,label,icon])=>{
          const I = Icon[icon];
          return (
            <div key={id} className={"admin-nav-item"+(tab===id?" active":"")} onClick={()=>{setTab(id);setShowForm(false);setEditing(null);}}>
              <I/> {label}
            </div>
          );
        })}
        <div style={{marginTop:"auto",paddingTop:20}}>
          <div className="admin-nav-item" onClick={onLogout}><Icon.logout/> Logout</div>
        </div>
      </div>

      <div className="admin-main">
        {tab==="overview" && (
          <div>
            <div className="admin-topbar"><h1>Dashboard</h1></div>
            <div className="stat-grid">
              <div className="stat-card"><div className="stat-bar" style={{background:"var(--red)"}}></div><div className="stat-num">{total}</div><div className="stat-lbl">Total Bookings</div></div>
              <div className="stat-card"><div className="stat-bar" style={{background:"var(--gold)"}}></div><div className="stat-num">{newCount}</div><div className="stat-lbl">New Bookings</div></div>
              <div className="stat-card"><div className="stat-bar" style={{background:"var(--green)"}}></div><div className="stat-num">{confirmedCount}</div><div className="stat-lbl">Confirmed</div></div>
              <div className="stat-card"><div className="stat-bar" style={{background:"var(--ink)"}}></div><div className="stat-num">{completedCount}</div><div className="stat-lbl">Completed</div></div>
            </div>
            <div className="admin-panel">
              <div className="admin-panel-head"><h2>Recent Booking Requests</h2></div>
              {bookings.length===0 ? <p style={{color:"var(--stone)"}}>No bookings yet.</p> : (
                <table>
                  <thead><tr><th>Name</th><th>Service</th><th>Date</th><th>Status</th></tr></thead>
                  <tbody>
                    {bookings.slice(0,5).map(b=>(
                      <tr key={b.id}><td>{b.fullName}</td><td>{b.service}</td><td>{b.projectDate}</td><td><span className={"badge badge-"+b.status.toLowerCase()}>{b.status}</span></td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
            <div className="admin-panel" style={{marginTop:24}}>
              <div className="admin-panel-head"><h2>Portfolio Summary</h2></div>
              <p style={{color:"var(--stone)",fontSize:14,lineHeight:1.7}}>
                {portfolio.length} total projects · {portfolio.filter(p=>p.published).length} published · {portfolio.filter(p=>p.featured).length} featured
              </p>
            </div>
          </div>
        )}

        {tab==="portfolio" && (
          <div>
            <div className="admin-topbar">
              <h1>Portfolio</h1>
              {!showForm && <button className="btn btn-primary btn-sm" onClick={()=>{setEditing(null);setShowForm(true);}}>+ Add Project</button>}
            </div>
            {showForm && (
              <PortfolioForm initial={editing} onSave={addOrUpdate} onCancel={()=>{setShowForm(false);setEditing(null);}}/>
            )}
            <div className="admin-panel">
              <div className="admin-panel-head"><h2>All Projects ({portfolio.length})</h2></div>
              {portfolio.length===0 ? <p style={{color:"var(--stone)"}}>No projects yet. Add your first one above.</p> : (
                <table>
                  <thead><tr><th></th><th>Title</th><th>Category</th><th>Status</th><th>Featured</th><th></th></tr></thead>
                  <tbody>
                    {portfolio.map(p=>(
                      <tr key={p.id}>
                        <td>{p.coverImage ? <img className="table-thumb" src={p.coverImage} alt=""/> : <div className="table-thumb" style={{background:p.cover_gradient||"var(--paper-dim)"}}></div>}</td>
                        <td>{p.title}{p.sample && <span style={{marginLeft:8,fontSize:10,color:"var(--stone-light)",fontWeight:800,letterSpacing:0.5}}>SAMPLE</span>}</td>
                        <td>{p.category}</td>
                        <td><span className={"badge "+(p.published?"badge-pub":"badge-draft")}>{p.published?"Published":"Draft"}</span></td>
                        <td>{p.featured?"Yes":"—"}</td>
                        <td style={{whiteSpace:"nowrap"}}>
                          <button className="icon-btn" title="Toggle publish" onClick={()=>togglePublish(p.id)}><Icon.eye/></button>
                          <button className="icon-btn" title="Edit" onClick={()=>{setEditing(p);setShowForm(true);window.scrollTo(0,0);}}><Icon.edit/></button>
                          <button className="icon-btn danger" title="Delete" onClick={()=>deleteProject(p.id)}><Icon.trash/></button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {tab==="bookings" && (
          <div>
            <div className="admin-topbar"><h1>Bookings</h1></div>
            <div className="admin-panel">
              <div className="admin-panel-head"><h2>All Booking Requests ({bookings.length})</h2></div>
              {bookings.length===0 ? <p style={{color:"var(--stone)"}}>No booking requests yet.</p> : (
                <table>
                  <thead><tr><th>Name</th><th>Contact</th><th>Service</th><th>Date</th><th>Location</th><th>Status</th><th></th></tr></thead>
                  <tbody>
                    {bookings.map(b=>(
                      <tr key={b.id}>
                        <td>{b.fullName}</td>
                        <td>{b.phone}<br/><span style={{color:"var(--stone)",fontSize:12}}>{b.email}</span></td>
                        <td>{b.service}</td>
                        <td>{b.projectDate}</td>
                        <td>{b.location||"—"}</td>
                        <td>
                          <select className="status-select" value={b.status} onChange={e=>updateBookingStatus(b.id,e.target.value)}>
                            {["New","Contacted","Confirmed","Completed","Cancelled"].map(s=>(<option key={s} value={s}>{s}</option>))}
                          </select>
                        </td>
                        <td><button className="icon-btn danger" onClick={()=>deleteBooking(b.id)}><Icon.trash/></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {tab==="settings" && (
          <div>
            <div className="admin-topbar"><h1>Settings</h1></div>
            <div className="admin-panel">
              <div className="admin-panel-head"><h2>About This Demo</h2></div>
              <p style={{color:"var(--stone)",fontSize:14.5,lineHeight:1.8}}>
                This admin dashboard is a front-end demo. Portfolio and booking data is saved to persistent browser-connected storage so it survives page reloads, but there is no real server, database or file storage behind it.
                <br/><br/>
                For a production deployment you would want: a real database (e.g. Postgres), server-side authentication with hashed passwords, cloud image storage (e.g. S3 or Cloudinary), and environment variables for all secrets — none of which should live in client-side code.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Main App ---------- */
function App(){
  const [page,setPage] = useState("home");
  const [portfolio,setPortfolio] = useState([]);
  const [bookings,setBookings] = useState([]);
  const [loading,setLoading] = useState(true);
  const [activeProject,setActiveProject] = useState(null);
  const [adminAuthed,setAdminAuthed] = useState(false);
  const [toast,showToast] = useToast();

  useEffect(()=>{
    (async ()=>{
      const [pf,bk] = await Promise.all([
        loadKey("shunkpa-portfolio", seedPortfolio()),
        loadKey("shunkpa-bookings", []),
      ]);
      setPortfolio(pf);
      setBookings(bk);
      setLoading(false);
    })();
  },[]);

  const addBooking = async (data)=>{
    const entry = {...data,id:"bk_"+Date.now(),status:"New",createdAt:new Date().toISOString()};
    const list = [entry,...bookings];
    setBookings(list);
    const ok = await saveKey("shunkpa-bookings", list);
    return true; // still show success even if sync fails, UX shouldn't block on storage
  };

  const persist = {
    savePortfolio: (list)=>saveKey("shunkpa-portfolio", list),
    saveBookings: (list)=>saveKey("shunkpa-bookings", list),
  };

  const go = (p)=>setPage(p);

  let body;
  if(page==="admin-login"){
    body = <AdminLogin onLogin={()=>{setAdminAuthed(true);setPage("admin");}}/>;
  } else if(page==="admin"){
    if(!adminAuthed){ body = <AdminLogin onLogin={()=>{setAdminAuthed(true);}}/>; }
    else{
      body = <AdminDashboard portfolio={portfolio} setPortfolio={setPortfolio} bookings={bookings} setBookings={setBookings}
               onLogout={()=>{setAdminAuthed(false);setPage("home");}} toast={showToast} persist={persist}/>;
    }
  } else {
    body = (
      <React.Fragment>
        <Navbar page={page} go={go}/>
        {page==="home" && <HomePage go={go} portfolio={portfolio} openProject={setActiveProject}/>}
        {page==="portfolio" && <PortfolioPage portfolio={portfolio} openProject={setActiveProject} loading={loading}/>}
        {page==="about" && <AboutPage/>}
        {page==="contact" && <ContactPage go={go}/>}
        {page==="booking" && <BookingPage addBooking={addBooking} toast={showToast}/>}
        <Footer go={go}/>
        <ProjectModal item={activeProject} onClose={()=>setActiveProject(null)}/>
      </React.Fragment>
    );
  }

  return (
    <div>
      {body}
      {toast && <div className={"toast"+(toast.type==="error"?" error":"")}>{toast.msg}</div>}
      {page!=="admin" && page!=="admin-login" && (
        <button
          onClick={()=>setPage("admin")}
          title="Admin"
          style={{position:"fixed",bottom:20,left:20,zIndex:500,width:40,height:40,borderRadius:"50%",background:"var(--ink)",color:"var(--white)",border:"none",display:"flex",alignItems:"center",justifyContent:"center",opacity:0.35,boxShadow:"var(--shadow-soft)"}}
          onMouseEnter={(e)=>e.currentTarget.style.opacity=1}
          onMouseLeave={(e)=>e.currentTarget.style.opacity=0.35}
        ><Icon.gear/></button>
      )}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App/>);
