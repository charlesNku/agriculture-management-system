const STORAGE_KEY = "agricollect_mvp_v1";
const STORAGE_FEE_PER_KG = 10;

const roles = {
  admin: "System Administrator",
  manager: "Cooperative Manager",
  officer: "Collection Officer",
  inspector: "Quality Inspector",
  storekeeper: "Storekeeper",
  finance: "Finance Officer",
  transport: "Transport Officer",
  farmer: "Farmer",
  buyer: "Buyer"
};

const rwandaLocations=window.AGRICOLLECT_RWANDA_LOCATIONS;
const rwandaDistrictSectors=Object.fromEntries(Object.entries(rwandaLocations).map(([district,sectors])=>[district,Object.keys(sectors)]));

const seed = {
  users: [
    {id:"u1",name:"Jean Manager",email:"manager@agricollect.rw",role:"manager",active:true},
    {id:"u2",name:"Alice Admin",email:"admin@agricollect.rw",role:"admin",active:true},
    {id:"u3",name:"Eric Officer",email:"officer@agricollect.rw",role:"officer",active:true},
    {id:"u4",name:"Claire Inspector",email:"inspector@agricollect.rw",role:"inspector",active:true},
    {id:"u5",name:"David Store",email:"store@agricollect.rw",role:"storekeeper",active:true},
    {id:"u6",name:"Fiona Finance",email:"finance@agricollect.rw",role:"finance",active:true},
    {id:"u7",name:"Peter Transport",email:"transport@agricollect.rw",role:"transport",active:true},
    {id:"u8",name:"Mukamana Jane",email:"farmer@agricollect.rw",role:"farmer",farmerId:"f1",active:true},
    {id:"u9",name:"Kigali Foods Ltd",email:"buyer@agricollect.rw",role:"buyer",buyerId:"b1",active:true}
  ],
  farmers: [
    {id:"f1",code:"F001",name:"Mukamana Jane",phone:"0788123456",district:"Huye",sector:"Tumba",cell:"",village:"Kamonyi",centre:"Huye Central",crops:"Irish potatoes",status:"Active"},
    {id:"f2",code:"F002",name:"Niyonzima Eric",phone:"0788234567",district:"Musanze",sector:"Muhoza",cell:"",village:"Kabona",centre:"Musanze North",crops:"Maize, Beans",status:"Active"},
    {id:"f3",code:"F003",name:"Uwimana Grace",phone:"0788345678",district:"Rubavu",sector:"Gisenyi",cell:"",village:"Nyamyumba",centre:"Rubavu West",crops:"Vegetables",status:"Active"},
    {id:"f4",code:"F004",name:"Habimana Paul",phone:"0788456789",district:"Huye",sector:"Ngoma",cell:"",village:"Kigoma",centre:"Huye Central",crops:"Irish potatoes",status:"Active"},
    {id:"f5",code:"F005",name:"Kamanzi Alice",phone:"0788567890",district:"Nyagatare",sector:"Rwempasha",cell:"",village:"Nyagatare",centre:"Nyagatare East",crops:"Maize",status:"Active"}
  ],
  centres: [
    {id:"c1",name:"Huye Central",district:"Huye",capacity:50000,occupied:19000,active:true},
    {id:"c2",name:"Musanze North",district:"Musanze",capacity:40000,occupied:8400,active:true},
    {id:"c3",name:"Rubavu West",district:"Rubavu",capacity:30000,occupied:4200,active:true},
    {id:"c4",name:"Nyagatare East",district:"Nyagatare",capacity:35000,occupied:0,active:true}
  ],
  deliveries: [
    {id:"d1",receipt:"RC-2026-001",farmerId:"f1",farmerCode:"F001",farmerName:"Mukamana Jane",crop:"Irish potatoes",variety:"Kinigi",centre:"Huye Central",gross:220,container:20,net:200,accepted:190,rejected:10,grade:"A",price:500,amount:95000,paid:60000,status:"Confirmed",date:"2026-12-21",inspected:true},
    {id:"d2",receipt:"RC-2026-002",farmerId:"f2",farmerCode:"F002",farmerName:"Niyonzima Eric",crop:"Maize",variety:"Hybrid",centre:"Musanze North",gross:510,container:25,net:485,accepted:470,rejected:15,grade:"A",price:450,amount:211500,paid:100000,status:"Confirmed",date:"2026-12-20",inspected:true},
    {id:"d3",receipt:"RC-2026-003",farmerId:"f3",farmerCode:"F003",farmerName:"Uwimana Grace",crop:"Vegetables",variety:"Cabbage",centre:"Rubavu West",gross:330,container:30,net:300,accepted:285,rejected:15,grade:"B",price:350,amount:99750,paid:99750,status:"Confirmed",date:"2026-12-19",inspected:true}
  ],
  batches: [
    {id:"bch1",number:"BCH-2026-001",deliveryId:"d1",farmer:"Mukamana Jane",crop:"Irish potatoes",grade:"A",quantity:190,reserved:0,dispatched:0,available:190,centre:"Huye Central",date:"2026-12-21"},
    {id:"bch2",number:"BCH-2026-002",deliveryId:"d2",farmer:"Niyonzima Eric",crop:"Maize",grade:"A",quantity:470,reserved:0,dispatched:0,available:470,centre:"Musanze North",date:"2026-12-20"},
    {id:"bch3",number:"BCH-2026-003",deliveryId:"d3",farmer:"Uwimana Grace",crop:"Vegetables",grade:"B",quantity:285,reserved:0,dispatched:0,available:285,centre:"Rubavu West",date:"2026-12-19"}
  ],
  schedules: [
    {id:"s1",farmerId:"f1",farmer:"Mukamana Jane",crop:"Irish potatoes",expected:200,centre:"Huye Central",date:"2026-12-23",time:"08:00",status:"Scheduled"},
    {id:"s2",farmerId:"f2",farmer:"Niyonzima Eric",crop:"Maize",expected:500,centre:"Musanze North",date:"2026-12-24",time:"09:30",status:"Scheduled"},
    {id:"s3",farmerId:"f4",farmer:"Habimana Paul",crop:"Irish potatoes",expected:300,centre:"Huye Central",date:"2026-12-25",time:"10:00",status:"Scheduled"}
  ],
  seedDistributions: [],
  payments: [
    {id:"p1",deliveryId:"d1",farmer:"Mukamana Jane",amount:60000,date:"2026-12-21",method:"Cash",reference:"CSH-001"},
    {id:"p2",deliveryId:"d2",farmer:"Niyonzima Eric",amount:100000,date:"2026-12-20",method:"Bank transfer",reference:"BK-8821"},
    {id:"p3",deliveryId:"d3",farmer:"Uwimana Grace",amount:99750,date:"2026-12-19",method:"Mobile money",reference:"MM-5512"}
  ],
  buyers: [{id:"b1",name:"Kigali Foods Ltd",phone:"0789001122",email:"buyer@agricollect.rw",district:"Kigali"}],
  orders: [
    {id:"o1",number:"ORD-2026-001",buyerId:"b1",buyer:"Kigali Foods Ltd",crop:"Irish potatoes",grade:"A",quantity:100,status:"Pending",date:"2026-12-21"},
    {id:"o2",number:"ORD-2026-002",buyerId:"b1",buyer:"Musanze Market",crop:"Maize",grade:"A",quantity:200,status:"Approved",date:"2026-12-20"}
  ],
  dispatches: [],
  notifications: [
    {id:"n1",title:"Storage capacity warning",text:"Huye Central is at 38% capacity",time:"15 min ago",type:"warning"},
    {id:"n2",title:"Payment outstanding",text:"Mukamana Jane has RWF 35,000 pending",time:"1 hour ago",type:"warning"},
    {id:"n3",title:"Upcoming collection",text:"3 collections are scheduled for tomorrow",time:"2 hours ago",type:"info"}
  ],
  losses: [],
  farmerSubmissions: [],
  activity: [
    {id:"a1",text:"Delivery RC-2026-001 confirmed",user:"Eric Officer",time:"2026-12-21 10:32"},
    {id:"a2",text:"Payment of RWF 60,000 recorded",user:"Fiona Finance",time:"2026-12-21 11:05"},
    {id:"a3",text:"Buyer order ORD-2026-001 created",user:"Kigali Foods Ltd",time:"2026-12-21 12:10"}
  ],
  prices: [
    {id:"pr1",crop:"Irish potatoes",grade:"A",price:500,status:"Approved",date:"2026-12-20"},
    {id:"pr2",crop:"Maize",grade:"A",price:450,status:"Approved",date:"2026-12-20"},
    {id:"pr3",crop:"Vegetables",grade:"B",price:350,status:"Approved",date:"2026-12-18"}
  ]
};

function loadDb() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) { localStorage.setItem(STORAGE_KEY, JSON.stringify(seed)); return structuredClone(seed); }
  const parsed = JSON.parse(saved);
  let removedLegacyPasswords = false;
  let addedSeedDistributions = false;
  let addedFarmerCells = false;
  let addedFarmerSubmissions = false;
  if (!Array.isArray(parsed.farmerSubmissions)) {
    parsed.farmerSubmissions = [];
    addedFarmerSubmissions = true;
  }
  if (!Array.isArray(parsed.seedDistributions)) {
    parsed.seedDistributions = [];
    addedSeedDistributions = true;
  }
  if (Array.isArray(parsed.farmers)) {
    parsed.farmers = parsed.farmers.map(farmer => {
      if (Object.prototype.hasOwnProperty.call(farmer, "cell")) return farmer;
      addedFarmerCells = true;
      return { ...farmer, cell: "" };
    });
  }
  if (Array.isArray(parsed.users)) {
    parsed.users = parsed.users.map(user => {
      if (!Object.prototype.hasOwnProperty.call(user, "password")) return user;
      removedLegacyPasswords = true;
      const { password, ...safeUser } = user;
      return safeUser;
    });
  }
  if (removedLegacyPasswords || addedSeedDistributions || addedFarmerCells || addedFarmerSubmissions) localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
  return parsed;
}
function saveDb() { localStorage.setItem(STORAGE_KEY, JSON.stringify(db)); }
let db = loadDb();
let session = null;
let supabaseClient = null;
let currentPage = "dashboard";
let adminAccounts = [];
let sharedDeliveryRequests = [];
let sharedNotifications = [];
let sharedDataError = "";
let sharedRefreshTimer = null;
let knownSharedNotificationIds = new Set();
let sharedRefreshErrorNotified = false;

const navByRole = {
  manager:["dashboard","farmers","seedfollowup","deliveries","stock","payments","orders","reports","users"],
  admin:["dashboard","farmers","seedfollowup","schedules","deliveries","inspections","stock","payments","orders","reports","users","centres"],
  officer:["dashboard","farmers","seedfollowup","schedules","deliveries"],
  inspector:["dashboard","inspections","deliveries"],
  storekeeper:["dashboard","seedfollowup","stock","schedules"],
  finance:["dashboard","payments","deliveries","reports"],
  transport:["dashboard","orders"],
  farmer:["dashboard","myseeds","mydeliveries","myschedule","mypayments"],
  buyer:["dashboard","produce","myorders"]
};
const navLabels = {
  dashboard:["Dashboard","&#9638;"], farmers:["Farmers","&#9787;"], schedules:["Schedules","&#9716;"],
  deliveries:["Deliveries","&#9878;"], inspections:["Inspections","&#10003;"], stock:["Stock & Batches","&#9633;"],
  payments:["Payments","&#36;"], orders:["Buyer Orders","&#9745;"],
  reports:["Reports","&#9783;"], users:["Users & Centres","&#9881;"], centres:["Collection Centres","&#8962;"],
  seedfollowup:["Seed follow-up","&#127806;"], myseeds:["My seeds","&#127793;"],
  mydeliveries:["My Deliveries","&#9878;"], myschedule:["My Schedule","&#9716;"], mypayments:["My Payments","&#36;"],
  produce:["Available Produce","&#127806;"], myorders:["My Orders","&#9745;"]
};

function money(n) { return "RWF " + Number(n || 0).toLocaleString("en-US"); }
function escapeHtml(v) { return String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"})[c]); }
function selectedOptionName(select) {
  return select?.selectedOptions[0]?.dataset.name||"";
}
function populateDistrictSelect(select, placeholder="Select district", selectedDistrict="") {
  if (!select) return;
  select.innerHTML=`<option value="">${escapeHtml(placeholder)}</option>`+
    Object.keys(rwandaDistrictSectors).sort().map(district=>
      `<option value="${escapeHtml(district)}" ${district===selectedDistrict?"selected":""}>${escapeHtml(district)}</option>`
    ).join("");
}
function populateSectorSelect(select, district, placeholder="Select sector", selectedSector="") {
  if (!select) return;
  const sectors=Object.keys(rwandaLocations[district]||{});
  select.disabled=!district;
  select.innerHTML=`<option value="">${escapeHtml(district?placeholder:"Select district first")}</option>`+
    sectors.map(sector=>
      `<option value="${escapeHtml(sector)}" ${sector===selectedSector?"selected":""}>${escapeHtml(sector)}</option>`
    ).join("");
  if (!sectors.includes(selectedSector)) select.value="";
}
function populateCellSelect(select,district,sector,selectedCell="") {
  if (!select) return;
  const cells=Object.entries(rwandaLocations[district]?.[sector]||{});
  select.disabled=!sector;
  select.innerHTML=`<option value="">${escapeHtml(sector?"Select cell":"Select sector first")}</option>`+
    cells.map(([id,cell])=>`<option value="${escapeHtml(id)}" data-name="${escapeHtml(cell.name)}" ${id===selectedCell?"selected":""}>${escapeHtml(cell.name)}</option>`).join("");
  if (!cells.some(([id])=>id===selectedCell))select.value="";
}
function populateVillageSelect(select,district,sector,cellId,selectedVillage="") {
  if (!select) return;
  const villages=rwandaLocations[district]?.[sector]?.[cellId]?.villages||[];
  select.disabled=!cellId;
  select.innerHTML=`<option value="">${escapeHtml(cellId?"Select village":"Select cell first")}</option>`+
    villages.map(village=>`<option value="${escapeHtml(village.id)}" data-name="${escapeHtml(village.name)}" ${village.id===selectedVillage?"selected":""}>${escapeHtml(village.name)}</option>`).join("");
  if (!villages.some(village=>village.id===selectedVillage))select.value="";
}
function bindLocationCascade(districtSelect,sectorSelect,cellSelect,villageSelect) {
  if (!districtSelect || !sectorSelect || !cellSelect || !villageSelect) return;
  const district=districtSelect.value,sector=sectorSelect.value,cell=cellSelect.value,village=villageSelect.value;
  populateDistrictSelect(districtSelect,"Select district",district);
  populateSectorSelect(sectorSelect,district,"Select sector",sector);
  populateCellSelect(cellSelect,district,sector,cell);
  populateVillageSelect(villageSelect,district,sector,cell,village);
  districtSelect.onchange=()=>{
    populateSectorSelect(sectorSelect,districtSelect.value);
    populateCellSelect(cellSelect,districtSelect.value,"");
    populateVillageSelect(villageSelect,districtSelect.value,"","");
  };
  sectorSelect.onchange=()=>{
    populateCellSelect(cellSelect,districtSelect.value,sectorSelect.value);
    populateVillageSelect(villageSelect,districtSelect.value,sectorSelect.value,"");
  };
  cellSelect.onchange=()=>populateVillageSelect(villageSelect,districtSelect.value,sectorSelect.value,cellSelect.value);
}
function toast(message) {
  const el=document.createElement("div"); el.className="toast"; el.textContent=message;
  document.getElementById("toastRoot").appendChild(el);
  setTimeout(()=>el.remove(),3000);
}
function addActivity(text) {
  db.activity.unshift({id:"a"+Date.now(),text,user:session?.name||"System",time:new Date().toISOString().slice(0,16).replace("T"," ")});
  saveDb();
}
function statusClass(status) {
  if(/confirmed|approved|paid|active|delivered|dispatched/i.test(status)) return "green";
  if(/harvested/i.test(status)) return "green";
  if(/pending|submitted|awaiting|scheduled|partial|preparing|issued|not planted|sown|germinating|growing|flowering/i.test(status)) return "orange";
  if(/rejected|cancelled|missed|needs support/i.test(status)) return "red";
  return "blue";
}

function init() {
  const loginError = document.getElementById("loginError");
  const signupMode = new URLSearchParams(window.location.search).get("mode") === "signup" || window.location.hash === "#signup";
  if (signupMode) {
    document.getElementById("loginForm").classList.add("hidden");
    document.getElementById("loginNote").classList.add("hidden");
    document.getElementById("signupPrompt").classList.add("hidden");
    document.getElementById("signupForm").classList.remove("hidden");
    document.getElementById("loginPrompt").classList.remove("hidden");
  }
  const configuredUrl = window.AGRICOLLECT_SUPABASE_URL;
  const configuredKey = window.AGRICOLLECT_SUPABASE_ANON_KEY;
  if (!window.supabase?.createClient) {
    loginError.textContent = "Supabase login library failed to load. Check your internet connection and reload.";
    document.querySelector("#loginForm button[type=submit]").disabled = true;
    document.querySelector("#signupForm button[type=submit]").disabled = true;
  } else if (configuredUrl && configuredKey && !configuredKey.includes("PASTE_")) {
    supabaseClient = window.supabase.createClient(configuredUrl, configuredKey);
  } else {
    loginError.textContent = "Supabase login is not configured. Add your project URL and publishable key to supabase-config.js.";
    document.querySelector("#loginForm button[type=submit]").disabled = true;
    document.querySelector("#signupForm button[type=submit]").disabled = true;
  }
  const signupRole=document.getElementById("signupRole");
  const signupFarmerLocation=document.getElementById("signupFarmerLocation");
  const farmerLocationInputs=Array.from(signupFarmerLocation.querySelectorAll("input,select"));
  const signupDistrict=document.getElementById("signupDistrict");
  const signupSector=document.getElementById("signupSector");
  const signupCell=document.getElementById("signupCell");
  const signupVillage=document.getElementById("signupVillage");
  bindLocationCascade(signupDistrict,signupSector,signupCell,signupVillage);
  const updateSignupLocation=()=>{
    const isFarmer=signupRole.value==="farmer";
    signupFarmerLocation.classList.toggle("hidden",!isFarmer);
    farmerLocationInputs.forEach(input=>{
      input.required=isFarmer;
      if(!isFarmer)input.value="";
    });
    if(!isFarmer){
      populateSectorSelect(signupSector,"");
      populateCellSelect(signupCell,"","");
      populateVillageSelect(signupVillage,"","","");
    }
  };
  signupRole.onchange=updateSignupLocation;
  updateSignupLocation();
  document.getElementById("showSignup").onclick=()=>{
    document.getElementById("loginForm").classList.add("hidden");
    document.getElementById("loginNote").classList.add("hidden");
    document.getElementById("signupPrompt").classList.add("hidden");
    document.getElementById("signupForm").classList.remove("hidden");
    document.getElementById("loginPrompt").classList.remove("hidden");
    document.getElementById("signupMessage").textContent="";
    document.getElementById("loginError").textContent="";
    updateSignupLocation();
  };
  document.getElementById("showLogin").onclick=()=>{
    document.getElementById("signupForm").classList.add("hidden");
    document.getElementById("loginPrompt").classList.add("hidden");
    document.getElementById("loginForm").classList.remove("hidden");
    document.getElementById("loginNote").classList.remove("hidden");
    document.getElementById("signupPrompt").classList.remove("hidden");
    document.getElementById("loginError").textContent="";
  };
  document.getElementById("togglePassword").onclick=()=>{
    const p=document.getElementById("loginPassword"); p.type=p.type==="password"?"text":"password";
  };
  document.getElementById("loginForm").onsubmit=async e=>{
    e.preventDefault();
    if (!supabaseClient) return;
    loginError.textContent = "";
    const submit = document.querySelector("#loginForm button[type=submit]");
    submit.disabled = true;
    submit.textContent = "Signing in...";
    let result;
    try {
      result = await supabaseClient.auth.signInWithPassword({
        email: document.getElementById("loginEmail").value.trim(),
        password: document.getElementById("loginPassword").value
      });
    } catch (error) {
      loginError.textContent = "Unable to contact Supabase: " + error.message;
      return;
    } finally {
      submit.disabled = false;
      submit.textContent = "Sign in";
    }
    const { data, error } = result;
    if (error) {
      loginError.textContent = error.message === "Invalid login credentials"
        ? "Invalid email or password. If you just registered, confirm your email before signing in."
        : error.message;
      return;
    }
    await activateSupabaseUser(data.user);
  };
  document.getElementById("signupForm").onsubmit=async e=>{
    e.preventDefault();
    if (!supabaseClient) return;
    const message=document.getElementById("signupMessage");
    const submit=document.querySelector("#signupForm button[type=submit]");
    const password=document.getElementById("signupPassword").value;
    const requestedRole=document.getElementById("signupRole").value;
    const farmerLocation={
      phone:document.getElementById("signupPhone").value.trim(),
      district:document.getElementById("signupDistrict").value.trim(),
      sector:document.getElementById("signupSector").value.trim(),
      cell:selectedOptionName(document.getElementById("signupCell")),
      village:selectedOptionName(document.getElementById("signupVillage"))
    };
    message.textContent="";
    if(password!==document.getElementById("signupPasswordConfirm").value){
      message.textContent="The passwords do not match.";
      return;
    }
    if(requestedRole==="farmer"&&Object.values(farmerLocation).some(value=>!value)){
      message.textContent="Enter your phone number and the district, sector, cell, and village where your farm is located.";
      return;
    }
    submit.disabled=true;
    submit.textContent="Creating account...";
    try {
      const {data,error}=await supabaseClient.auth.signUp({
        email:document.getElementById("signupEmail").value.trim(),
        password,
        options:{data:{
          full_name:document.getElementById("signupName").value.trim(),
          requested_role:requestedRole,
          ...(requestedRole==="farmer"?farmerLocation:{})
        }}
      });
      if(error) {
        message.textContent=error.message;
        return;
      }
      if(data.session) {
        try {
          const {error:signOutError}=await supabaseClient.auth.signOut();
          if(signOutError) {
            message.textContent="Your account was created, but automatic sign-out failed: "+signOutError.message+" Please sign out before continuing.";
            return;
          }
        } catch(error) {
          message.textContent="Your account was created, but automatic sign-out failed: "+error.message+" Please sign out before continuing.";
          return;
        }
      }
      document.getElementById("loginEmail").value=document.getElementById("signupEmail").value.trim();
      document.getElementById("signupForm").reset();
      updateSignupLocation();
      message.textContent="";
      document.getElementById("signupForm").classList.add("hidden");
      document.getElementById("loginPrompt").classList.add("hidden");
      document.getElementById("loginForm").classList.remove("hidden");
      document.getElementById("loginNote").classList.remove("hidden");
      document.getElementById("signupPrompt").classList.remove("hidden");
      document.getElementById("loginError").textContent="Account created and saved. Sign in with your new credentials. If email confirmation is enabled, confirm your email first."+
        (requestedRole==="officer"?" An administrator must approve your officer request before you can access staff tools.":"");
    } catch(error) {
      message.textContent="Unable to create your account: "+error.message;
    } finally {
      submit.disabled=false;
      submit.textContent="Create account";
    }
  };
  document.getElementById("logoutBtn").onclick=async()=>{
    let result;
    try {
      result=await supabaseClient.auth.signOut();
    } catch(error) {
      toast("Could not sign out: "+error.message);
      return;
    }
    if(result.error){toast("Could not sign out: "+result.error.message);return;}
    if(sharedRefreshTimer)clearInterval(sharedRefreshTimer);
    sharedRefreshTimer=null;
    session=null;
    document.getElementById("app").classList.add("hidden");
    document.getElementById("loginScreen").classList.remove("hidden");
  };
  document.getElementById("menuBtn").onclick=()=>document.getElementById("sidebar").classList.toggle("open");
  document.getElementById("notificationBtn").onclick=renderNotifications;
  document.getElementById("globalSearch").oninput=globalSearch;
  restoreSupabaseSession();
}

async function restoreSupabaseSession() {
  if (!supabaseClient) return;
  try {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) {
      document.getElementById("loginError").textContent = "Unable to restore your sign-in: " + error.message;
      return;
    }
    if (data.session) await activateSupabaseUser(data.session.user);
  } catch (error) {
    document.getElementById("loginError").textContent = "Unable to restore your sign-in: " + error.message;
  }
}

async function activateSupabaseUser(user) {
  const appMetadata = user.app_metadata || {};
  const requestedRole = user.user_metadata?.requested_role;
  const publicRoles = ["farmer", "buyer"];
  const role = appMetadata.role || (publicRoles.includes(requestedRole) ? requestedRole : null);
  const disabled = appMetadata.account_status === "disabled";
  if (disabled || !Object.prototype.hasOwnProperty.call(roles, role)) {
    document.getElementById("loginError").textContent =
      disabled
        ? "This account has been disabled. Contact a cooperative administrator for help."
        : "This account is not authorized yet. Ask a cooperative administrator to assign your staff role, then sign in again.";
    try {
      const {error}=await supabaseClient.auth.signOut();
      if(error) document.getElementById("loginError").textContent += " Sign-out failed: "+error.message;
    } catch(error) {
      document.getElementById("loginError").textContent += " Sign-out failed: "+error.message;
    }
    return;
  }
  session = {
    id: user.id,
    email: user.email,
    name: user.user_metadata?.full_name || user.user_metadata?.name || user.email,
    role,
    farmerId: appMetadata.farmer_id || null,
    buyerId: appMetadata.buyer_id || null
  };
  await refreshSharedData();
  startApp();
}

async function refreshSharedData(notifyNew=false) {
  if (!supabaseClient || !session) return null;
  const canViewDeliveryRequests=["farmer","admin"].includes(session.role);
  const requestsQuery=canViewDeliveryRequests
    ? supabaseClient.from("farmer_delivery_requests").select("*").order("created_at",{ascending:false}).limit(100)
    : Promise.resolve({data:[],error:null});
  try {
    const [requestsResult,notificationsResult]=await Promise.all([
      requestsQuery,
      supabaseClient.from("notifications").select("id,title,body,type,read_at,created_at").order("created_at",{ascending:false}).limit(50)
    ]);
    const resultError=requestsResult.error||notificationsResult.error;
    if(resultError)throw resultError;
    sharedDeliveryRequests=requestsResult.data||[];
    sharedNotifications=notificationsResult.data||[];
    const newNotifications=sharedNotifications.filter(item=>!knownSharedNotificationIds.has(item.id));
    if(notifyNew&&newNotifications.length){
      toast(`New notification: ${newNotifications[0].title}`);
    }
    knownSharedNotificationIds=new Set(sharedNotifications.map(item=>item.id));
    sharedDataError="";
    return null;
  } catch(error) {
    sharedDataError=error.message||"Unable to load shared delivery information.";
    return error;
  }
}

function startApp() {
  document.getElementById("loginScreen").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  document.getElementById("headerName").textContent=session.name;
  document.getElementById("headerRole").textContent=roles[session.role];
  document.getElementById("headerAvatar").textContent=session.name.split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase();
  if(sharedRefreshTimer)clearInterval(sharedRefreshTimer);
  sharedRefreshTimer=setInterval(async()=>{
    const error=await refreshSharedData(true);
    if(error){
      if(!sharedRefreshErrorNotified){
        toast("Live delivery updates are unavailable: "+error.message);
        sharedRefreshErrorNotified=true;
      }
      if(!document.querySelector("#modalRoot .modal"))renderPage(currentPage);
      return;
    }
    sharedRefreshErrorNotified=false;
    renderNav();
    if(currentPage==="farmers"&&session.role==="admin"){
      loadOnlineRegistrations(true);
    }
    if(!document.querySelector("#modalRoot .modal")&&["dashboard","deliveries"].includes(currentPage)){
      renderPage(currentPage);
    }
  },30000);
  renderNav(); renderPage("dashboard");
}
function renderNav() {
  const nav=document.getElementById("mainNav");
  nav.innerHTML=(navByRole[session.role]||["dashboard"]).map(k=>{
    const [label,icon]=navLabels[k];
    return `<button class="nav-item ${currentPage===k?"active":""}" data-page="${k}"><span class="nav-icon">${icon}</span><span>${label}</span></button>`;
  }).join("");
  nav.queryState=nav.querySelectorAll;
  nav.querySelectorAll("button").forEach(b=>b.onclick=()=>{renderPage(b.dataset.page);document.getElementById("sidebar").classList.remove("open");});
  document.getElementById("notificationCount").textContent=db.notifications.length+sharedNotifications.filter(item=>!item.read_at).length;
}
function renderPage(page) {
  currentPage=page; renderNav();
  const content=document.getElementById("pageContent");
  const renderers={dashboard, farmers, schedules, seedfollowup:seedFollowup, myseeds, deliveries, inspections, stock, payments, orders, reports, users, centres, mydeliveries, myschedule, mypayments, produce, myorders};
  content.innerHTML=(renderers[page]||dashboard)();
  bindPageActions(page);
}
function pageHeader(title,subtitle,actions="") {
  return `<div class="page-header"><div><h2>${title}</h2><p>${subtitle}</p></div><div class="header-actions">${actions}</div></div>`;
}
function metric(title,value,icon,foot="") {
  return `<article class="metric-card"><div class="metric-top"><span>${title}</span><span class="metric-icon">${icon}</span></div><div class="metric-value">${value}</div><div class="metric-foot">${foot}</div></article>`;
}
function sharedDataNotice() {
  return sharedDataError
    ? `<section class="panel shared-error"><div class="panel-body"><strong>Shared delivery data could not be loaded.</strong><p>${escapeHtml(sharedDataError)}</p><p>Confirm that the latest <code>supabase/schema.sql</code> has been applied in the Supabase SQL Editor, then reload.</p></div></section>`
    : "";
}
function deliveryRequestStatus(request) {
  if(request.status==="awaiting_approval"&&request.payment_status!=="submitted"&&request.payment_status!=="verified")return "Awaiting storage payment";
  if(request.status==="awaiting_approval")return "Awaiting administrator approval";
  if(request.status==="approved_awaiting_delivery")return "Approved — awaiting product";
  if(request.status==="awaiting_confirmation")return "Waiting for product confirmation";
  if(request.status==="confirmed")return "Confirmed";
  return request.status;
}
function deliveryPaymentStatus(request) {
  return {
    unpaid:"Not submitted",
    submitted:"Awaiting verification",
    verified:"Verified",
    rejected:"Rejected — resubmit"
  }[request.payment_status]||request.payment_status;
}
function sharedDeliveryRequestsPanel(requests,title="Product delivery history") {
  if(!requests.length){
    return `<section class="panel"><div class="panel-header"><div><h3>${title}</h3><p>Track each request from administrator approval through product confirmation.</p></div></div><div class="empty-state">No product storage requests yet.</div></section>`;
  }
  const isStaff=session.role==="admin";
  const header=isStaff
    ?`<th>Farmer</th><th>Product</th><th>Variety</th><th>Quantity</th><th>Storage fee</th><th>Payment</th><th>Requested date</th><th>Status</th><th>Actions</th>`
    :`<th>Product</th><th>Variety</th><th>Collection centre</th><th>Planned date</th><th>Quantity</th><th>Storage fee</th><th>Payment</th><th>Status</th><th>Actions</th>`;
  const rows=requests.map(request=>{
    const status=deliveryRequestStatus(request);
    const statusClassName=request.status==="confirmed"?"green":request.status==="approved_awaiting_delivery"?"blue":"orange";
    let actions="";
    if(session.role==="farmer"&&request.status==="awaiting_approval"&&["unpaid","rejected"].includes(request.payment_status)){
      actions=`<button class="table-action" data-action="submitSharedDeliveryPayment" data-id="${escapeHtml(request.id)}">Submit payment details</button>`;
    }else if(session.role==="farmer"&&request.status==="awaiting_approval"&&request.payment_status==="submitted"){
      actions='<span class="muted">Waiting for payment verification</span>';
    }else if(session.role==="farmer"&&request.status==="approved_awaiting_delivery"){
      actions=`<button class="table-action" data-action="markSharedProductSent" data-id="${escapeHtml(request.id)}">Mark product sent</button>`;
    }else if(session.role==="admin"&&request.status==="awaiting_approval"&&request.payment_status==="submitted"){
      actions=`<button class="table-action" data-action="verifySharedDeliveryPayment" data-id="${escapeHtml(request.id)}">Verify payment</button> <button class="table-action danger-action" data-action="rejectSharedDeliveryPayment" data-id="${escapeHtml(request.id)}">Reject payment</button>`;
    }else if(session.role==="admin"&&request.status==="awaiting_approval"&&request.payment_status==="verified"){
      actions=`<button class="table-action" data-action="approveSharedDelivery" data-id="${escapeHtml(request.id)}">Approve request</button>`;
    }else if(session.role==="admin"&&request.status==="awaiting_confirmation"){
      actions=`<button class="table-action" data-action="confirmSharedDelivery" data-id="${escapeHtml(request.id)}">Confirm product received</button>`;
    }else{
      actions=request.status==="approved_awaiting_delivery"&&isStaff
        ?'<span class="muted">Waiting for farmer</span>'
        :request.status==="awaiting_approval"&&isStaff
          ?'<span class="muted">Waiting for farmer payment</span>'
        :'<span class="muted">—</span>';
    }
    const paymentCell=`<td><span class="status ${request.payment_status==="verified"?"green":request.payment_status==="rejected"?"red":"orange"}">${escapeHtml(deliveryPaymentStatus(request))}</span>${isStaff&&request.payment_reference?`<small class="table-subtext">${escapeHtml(request.payment_method)} · ${escapeHtml(request.payment_reference)}</small>`:""}</td>`;
    const details=isStaff
      ?`<td><strong>${escapeHtml(request.farmer_name)}</strong><small class="table-subtext">${escapeHtml(request.farmer_email)}</small></td>
        <td>${escapeHtml(request.crop)}</td><td>${escapeHtml(request.variety)}</td><td>${Number(request.net_weight_kg).toLocaleString()} kg</td>
        <td>${money(request.storage_fee_amount)}</td>${paymentCell}<td>${new Date(request.created_at).toLocaleDateString()}</td>`
      :`<td><strong>${escapeHtml(request.crop)}</strong></td><td>${escapeHtml(request.variety)}</td>
        <td>${escapeHtml(request.collection_centre)}</td><td>${escapeHtml(request.delivery_date)}</td>
        <td>${Number(request.net_weight_kg).toLocaleString()} kg</td><td>${money(request.storage_fee_amount)}</td>${paymentCell}`;
    return `<tr>${details}<td><span class="status ${statusClassName}">${escapeHtml(status)}</span></td><td>${actions}</td></tr>`;
  }).join("");
  return `<section class="panel"><div class="panel-header"><div><h3>${title}</h3><p>${isStaff?"Approve new requests and confirm products when they arrive.":"Review every request, estimated fee, and confirmation status."}</p></div></div><div class="panel-body"><div class="table-wrap"><table><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table></div></div></section>`;
}
function farmerDeliveryWorkflow() {
  return `<section class="panel"><div class="panel-header"><div><h3>How storage requests work</h3><p>Storage is charged at ${money(STORAGE_FEE_PER_KG)} per kilogram.</p></div><span class="status green">${money(STORAGE_FEE_PER_KG)} / kg</span></div><div class="panel-body"><div class="delivery-steps"><div><span>1</span><strong>Request storage</strong><small>Choose your product, collection centre, planned date, and quantity.</small></div><div><span>2</span><strong>Pay and submit proof</strong><small>Enter your payment method and transaction or receipt reference.</small></div><div><span>3</span><strong>Wait for approval</strong><small>An administrator verifies payment before approving delivery.</small></div><div><span>4</span><strong>Send and confirm</strong><small>Mark the product sent after approval; the administrator confirms receipt.</small></div></div><p class="muted delivery-payment-note">The fee is calculated from the requested kilograms. Payment is verified by an administrator; this form does not process payments.</p></div></section>`;
}
function systemInformation() {
  return `<section class="panel"><div class="panel-header"><h3>Information for this system</h3></div><div class="panel-body"><p>AgriCollect helps cooperatives manage farmer registration, produce collection, seed distribution, and field follow-up visits.</p></div></section>`;
}
function recentNotifications(limit=4) {
  return [
    ...sharedNotifications.map(item=>({
      title:item.title,
      text:item.body,
      time:new Date(item.created_at).toLocaleString()
    })),
    ...db.notifications
  ].slice(0,limit);
}
function dashboard() {
  if(session.role==="farmer") return farmerDashboard();
  if(session.role==="buyer") return buyerDashboard();
  const accepted=db.deliveries.reduce((a,d)=>a+d.accepted,0);
  const rejected=db.deliveries.reduce((a,d)=>a+d.rejected,0);
  const stock=db.batches.reduce((a,b)=>a+b.available,0);
  const outstanding=db.deliveries.reduce((a,d)=>a+(d.amount-d.paid),0);
  const pendingOrders=db.orders.filter(o=>o.status==="Pending").length;
  const today=new Date().toISOString().slice(0,10);
  const seedFollowUpsDue=(db.seedDistributions||[]).filter(distribution=>{
    const latest=latestSeedFollowUp(distribution);
    return latest?.nextVisitDate&&latest.nextVisitDate<=today&&latest.stage!=="Harvested";
  }).length;
  let cards=`${metric("Registered farmers",db.farmers.length,"&#9787;",'<span class="positive">+3</span> this month')}
  ${metric("Active centres",db.centres.filter(c=>c.active).length,"&#8962","All operating")}
  ${metric("Produce collected",accepted+" kg","&#9878;",'<span class="positive">+12%</span> this month')}
  ${metric("Available stock",stock.toLocaleString()+" kg","&#9633;","Across all centres")}`;
  cards+=`${metric("Pending payments",money(outstanding),"&#36;", "Across open deliveries")}
  ${metric("Pending buyer orders",pendingOrders,"&#9745;", "Awaiting approval")}
  ${metric("Rejected / lost",(rejected+db.losses.reduce((a,l)=>a+l.quantity,0))+" kg","&#9888;", "This month")}
  ${metric("Upcoming collections",db.schedules.filter(s=>s.status==="Scheduled").length,"&#9716;", "Next 7 days")}
  ${metric("Seed follow-ups due",seedFollowUpsDue,"&#127806;","Field visits needed")}`;
  if(session.role==="admin"){
    cards+=`${metric("New storage requests",sharedDeliveryRequests.filter(request=>request.status==="awaiting_approval").length,"&#9716;","Payment and approval review")}
    ${metric("Payments to verify",sharedDeliveryRequests.filter(request=>request.payment_status==="submitted").length,"&#36;","Farmer storage fees")}
    ${metric("Products to confirm",sharedDeliveryRequests.filter(request=>request.status==="awaiting_confirmation").length,"&#9878;","Marked as sent by farmers")}`;
  }
  const adminNotice=session.role==="admin"
    ? `<section class="panel"><div class="panel-body"><strong>System administration</strong><p class="muted">Review new account registrations and submitted storage payments below. Verify each payment before approving its request.</p><div class="header-actions"><button class="secondary-btn" data-action="navigatePage" data-page="farmers">Farmer management</button><button class="secondary-btn" data-action="navigatePage" data-page="deliveries">Review payments</button></div></div></section>`
    : "";
  const registrations=session.role==="admin"?onlineRegistrationsPanel():"";
  return pageHeader(session.role==="admin"?"Administrator dashboard":"Good morning, "+session.name.split(" ")[0],"Here's what is happening in your cooperative today.",
    `<button class="secondary-btn" data-action="exportCsv" data-report="dashboard">Download report</button><button class="primary-btn" data-action="openModal" data-modal="delivery">+ Record delivery</button>`)+
  adminNotice+registrations+`<div class="cards-grid">${cards}</div>`+systemInformation()+`
  <div class="dashboard-grid">
    <section class="panel"><div class="panel-header"><div><h3>Collection trends</h3><p>Monthly accepted produce</p></div></div><div class="panel-body">
      <div class="chart-bars">${[42,68,54,82,76,93].map((h,i)=>`<div class="bar-group"><div class="bar" style="height:${h}%"></div><div class="bar light" style="height:${Math.max(20,h-18)}%"></div><span class="bar-label">${["Jul","Aug","Sep","Oct","Nov","Dec"][i]}</span></div>`).join("")}</div>
      <div class="chart-legend"><span><i class="legend-dot" style="background:#31865a"></i>Accepted</span><span><i class="legend-dot" style="background:#9dc6ad"></i>Expected</span></div>
    </div></section>
    <section class="panel"><div class="panel-header"><div><h3>Alerts & notifications</h3><p>Items requiring attention</p></div></div><div class="alert-list">${recentNotifications().map(item=>`<div class="alert-item"><div class="alert-icon">&#9888;</div><div><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.text)}</p></div><time>${escapeHtml(item.time||"")}</time></div>`).join("")}</div></section>
  </div>
  <section class="panel"><div class="panel-header"><div><h3>Recent activity</h3><p>Latest system transactions</p></div></div><div class="table-wrap"><table><thead><tr><th>Activity</th><th>User</th><th>Date & time</th></tr></thead><tbody>${db.activity.slice(0,6).map(a=>`<tr><td>${escapeHtml(a.text)}</td><td>${escapeHtml(a.user)}</td><td>${escapeHtml(a.time)}</td></tr>`).join("")}</tbody></table></div></section>`;
}
function farmerDashboard() {
  const legacyDeliveries=db.deliveries.filter(isCurrentFarmerDelivery);
  const seedRecords=(db.seedDistributions||[]).filter(distribution=>distribution.farmerId===session.farmerId);
  const nextSeedVisit=seedRecords
    .map(distribution=>latestSeedFollowUp(distribution)?.nextVisitDate)
    .filter(date=>date&&date>=new Date().toISOString().slice(0,10))
    .sort()[0]||"None";
  const awaitingApproval=sharedDeliveryRequests.filter(request=>request.status==="awaiting_approval").length;
  const awaitingDelivery=sharedDeliveryRequests.filter(request=>request.status==="approved_awaiting_delivery").length;
  const awaitingConfirmation=sharedDeliveryRequests.filter(request=>request.status==="awaiting_confirmation").length;
  const confirmed=sharedDeliveryRequests.filter(request=>request.status==="confirmed");
  const submittedKg=sharedDeliveryRequests.reduce((sum,request)=>sum+Number(request.net_weight_kg||0),0);
  const estimatedFees=sharedDeliveryRequests.reduce((sum,request)=>sum+Number(request.storage_fee_amount||0),0);
  const linkedFarmer=db.farmers.find(farmer=>farmer.id===session.farmerId);
  const mySubmission=farmerSubmissionForSession();
  const profileStatus=mySubmission?.status|| (linkedFarmer?"Confirmed":"Needs information");
  return pageHeader("My farm dashboard","Request product storage and track every step through confirmation",
    `<button class="primary-btn" data-action="openModal" data-modal="delivery">+ Request storage</button>`)+
  sharedDataNotice()+
  `<div class="cards-grid">${metric("Storage requests",sharedDeliveryRequests.length,"&#9878;","All requests")}
  ${metric("Quantity requested",submittedKg.toLocaleString()+" kg","&#127806;","Across all requests")}
  ${metric("Waiting for approval",awaitingApproval,"&#9716;","Administrator review")}
  ${metric("Approved — send product",awaitingDelivery,"&#10003;","Ready for delivery")}
  ${metric("Waiting for confirmation",awaitingConfirmation,"&#9878;","Product marked as sent")}
  ${metric("Confirmed",confirmed.length,"&#10003;","Received by cooperative")}
  ${metric("Estimated storage fees",money(estimatedFees),"&#36;",`${money(STORAGE_FEE_PER_KG)} per kg`)}
  ${metric("Seed distributions",seedRecords.length,"&#127793;","Linked to your farm")}
  ${metric("Next seed visit",nextSeedVisit,"&#9716;","Follow-up")}</div>
  ${farmerDeliveryWorkflow()}
  ${sharedDeliveryRequestsPanel(sharedDeliveryRequests,"Product storage requests")}
  <section class="panel"><div class="panel-header"><div><h3>Farmer record information</h3><p>Keep your cooperative profile details current.</p></div><span class="status ${statusClass(profileStatus)}">${escapeHtml(profileStatus)}</span></div><div class="panel-body"><button class="secondary-btn" data-action="openModal" data-modal="farmerProfile">${linkedFarmer?"Update profile":"Complete profile"}</button></div></section>
  ${legacyDeliveries.length?`<section class="panel"><div class="panel-header"><h3>Previously recorded deliveries</h3></div><div class="table-wrap">${deliveryTable(legacyDeliveries)}</div></section>`:""}`;
}
function buyerDashboard() {
  const os=db.orders.filter(o=>o.buyerId===session.buyerId);
  const stock=db.batches.reduce((a,b)=>a+b.available,0);
  return pageHeader("Buyer dashboard","Browse produce and track your orders")+
  `<div class="cards-grid">${metric("Available produce",stock+" kg","&#127806;","Ready to order")}
  ${metric("My orders",os.length,"&#9745;","All time")}
  ${metric("Pending",os.filter(o=>o.status==="Pending").length,"&#9716;","Awaiting approval")}
  ${metric("Approved",os.filter(o=>o.status==="Approved").length,"&#10003;","Reserved")}</div>
  ${systemInformation()}<section class="panel"><div class="panel-header"><h3>Available stock</h3></div><div class="table-wrap">${stockTable(db.batches.filter(b=>b.available>0))}</div></section>`;
}
 
function farmers() {
  const submissions=db.farmerSubmissions||[];
  const pendingSubmissions=submissions.filter(submission=>submission.status==="Submitted");
  const onlineRegistrations=session.role==="admin"?onlineRegistrationsPanel(true):"";
  const submissionPanel=session.role==="admin"?`<section class="panel"><div class="panel-header"><div><h3>Farmer record submissions</h3><p>Information submitted by newly registered farmers.</p></div><span class="status orange">${pendingSubmissions.length} waiting</span></div>
    <div class="panel-body"><div class="table-wrap"><table><thead><tr><th>Farmer</th><th>Phone</th><th>District</th><th>Sector</th><th>Cell</th><th>Village</th><th>Crops</th><th>Status</th><th></th></tr></thead><tbody>${submissions.length?submissions.map(submission=>`<tr><td><strong>${escapeHtml(submission.name)}</strong></td><td>${escapeHtml(submission.phone)}</td><td>${escapeHtml(submission.district)}</td><td>${escapeHtml(submission.sector)}</td><td>${escapeHtml(submission.cell)}</td><td>${escapeHtml(submission.village)}</td><td>${escapeHtml(submission.crops)}</td><td><span class="status ${statusClass(submission.status)}">${escapeHtml(submission.status)}</span></td><td>${submission.status==="Submitted"?`<button class="table-action" data-action="approveFarmerSubmission" data-id="${escapeHtml(submission.id)}">Approve</button>`:""}</td></tr>`).join(""):`<tr><td colspan="9">No farmer record submissions yet.</td></tr>`}</tbody></table></div></div></section>`
    : "";
  return pageHeader("Farmer management","Register and manage cooperative farmers",
    `<button class="primary-btn" data-action="openModal" data-modal="farmer">+ Add farmer</button>`)+
  onlineRegistrations+submissionPanel+
  `<section class="panel"><div class="panel-header"><h3>Registered farmers</h3><span class="status green">${db.farmers.length} active</span></div>
  <div class="panel-body"><div class="toolbar"><input id="farmerSearch" placeholder="Search farmer or ID"><select id="centreFilter"><option value="">All collection centres</option>${db.centres.map(c=>`<option>${c.name}</option>`).join("")}</select></div>
  <div class="table-wrap"><table><thead><tr><th>Farmer ID</th><th>Name</th><th>Phone</th><th>District</th><th>Sector</th><th>Cell</th><th>Village</th><th>Collection centre</th><th>Crops</th><th>Status</th><th>Actions</th></tr></thead><tbody>${db.farmers.map(f=>`<tr><td><strong>${escapeHtml(f.code)}</strong></td><td>${escapeHtml(f.name)}</td><td>${escapeHtml(f.phone)}</td><td>${escapeHtml(f.district)}</td><td>${escapeHtml(f.sector)}</td><td>${escapeHtml(f.cell||"Not recorded")}</td><td>${escapeHtml(f.village)}</td><td>${escapeHtml(f.centre)}</td><td>${escapeHtml(f.crops)}</td><td><span class="status green">${escapeHtml(f.status)}</span></td><td><button class="table-action" data-action="farmerHistory" data-id="${escapeHtml(f.id)}">View</button>${session.role==="admin"?` <button class="table-action danger-action" data-action="deleteFarmerProfile" data-id="${escapeHtml(f.id)}">Delete</button>`:""}</td></tr>`).join("")}</tbody></table></div></div></section>`;
}
function deliveryTable(rows) {
  if(!rows.length) return `<div class="empty-state">No delivery records found</div>`;
  return `<table><thead><tr><th>Receipt</th><th>Farmer</th><th>Crop</th><th>Net kg</th><th>Accepted</th><th>Rejected</th><th>Amount due</th><th>Status</th><th></th></tr></thead><tbody>${rows.map(d=>`<tr><td><strong>${d.receipt}</strong></td><td>${escapeHtml(d.farmerName)}</td><td>${escapeHtml(d.crop)}</td><td>${d.net}</td><td>${d.accepted}</td><td>${d.rejected}</td><td>${money(d.amount)}</td><td><span class="status ${statusClass(d.status)}">${escapeHtml(d.status)}</span></td><td><button class="table-action" data-action="receipt" data-id="${d.id}">Receipt</button>${session.role==="admin"&&!d.receiptConfirmed&&d.status==="Awaiting confirmation"?` <button class="table-action" data-action="confirmDelivery" data-id="${d.id}">Confirm received</button>`:""}</td></tr>`).join("")}</tbody></table>`;
}
function onlineRegistrationsPanel(farmersOnly=false) {
  const title=farmersOnly?"Online farmer registrations":"Online registrations";
  const description=farmersOnly
    ?"New farmer accounts appear here as soon as they register, even before they request product storage."
    :"Farmer, buyer, and officer registrations appear here as soon as users sign up.";
  const roleColumn=farmersOnly?"":`<th>Requested as</th>`;
  return `<section class="panel"><div class="panel-header"><div><h3>${title}</h3><p>${description}</p></div><button class="secondary-btn" data-action="refreshOnlineRegistrations" data-farmers-only="${farmersOnly}">Refresh</button></div><div class="panel-body"><div id="onlineRegistrationFeedback" class="muted" role="status" aria-live="polite">Loading online registrations...</div><div class="table-wrap"><table><thead><tr><th>${farmersOnly?"Farmer":"Name"}</th><th>Email</th>${roleColumn}<th>Phone</th><th>Location</th><th>Email verified</th><th>Registered</th></tr></thead><tbody id="onlineRegistrationRows"></tbody></table></div></div></section>`;
}
function farmerSubmissionForSession(){
  return (db.farmerSubmissions||[]).find(submission=>submission.userId===session.id);
}
function isCurrentFarmerDelivery(delivery){
  return delivery.farmerId===session.farmerId||delivery.submittedByUserId===session.id;
}
function deliveries() {
  const submission=session.role==="farmer"?farmerSubmissionForSession():null;
  const visible=session.role==="farmer"?db.deliveries.filter(isCurrentFarmerDelivery):db.deliveries;
  const actions=session.role==="farmer"
    ? `<button class="primary-btn" data-action="openModal" data-modal="delivery">+ Request storage</button>`
    : `<button class="primary-btn" data-action="openModal" data-modal="delivery">+ Record delivery</button>`;
  const profileNotice=session.role==="farmer"&&submission?.status==="Submitted"
    ? `<section class="panel"><div class="panel-body"><strong>Your farmer profile is awaiting administrator approval.</strong><p class="muted">Product submissions are still linked securely to your signed-in account.</p></div></section>`
    : "";
  const canReviewShared=session.role==="admin";
  const sharedPanel=session.role==="farmer"||canReviewShared
    ?sharedDeliveryRequestsPanel(sharedDeliveryRequests,session.role==="farmer"?"My storage requests":"Farmer storage requests")
    :"";
  const localPanel=visible.length||session.role!=="farmer"
    ?`<section class="panel"><div class="panel-header"><h3>${session.role==="farmer"?"Previously recorded deliveries":"Local delivery records"}</h3></div><div class="panel-body"><div class="toolbar"><input id="deliverySearch" placeholder="Search receipt or farmer"><select id="deliveryStatus"><option value="">All statuses</option><option>Confirmed</option><option>Awaiting confirmation</option><option>Awaiting inspection</option></select></div><div class="table-wrap">${deliveryTable(visible)}</div></div></section>`
    :"";
  return pageHeader(session.role==="farmer"?"My produce deliveries":"Produce deliveries",session.role==="farmer"?"Submit products and track administrator confirmation":"Record weights and confirm produce collections",
    actions)+sharedDataNotice()+profileNotice+
    (session.role==="admin"?`<section class="panel"><div class="panel-body"><strong>Storage rate: ${money(STORAGE_FEE_PER_KG)} per kilogram</strong><p class="muted">The rate is calculated automatically for every new farmer request.</p></div></section>`:"")+sharedPanel+localPanel;
}
function inspections() {
  const pending=db.deliveries.filter(d=>!d.inspected);
  return pageHeader("Quality inspections","Inspect weighed deliveries and approve accepted quantities",
    `<button class="primary-btn" data-action="openModal" data-modal="inspection">+ Inspect delivery</button>`)+
  `<section class="panel"><div class="panel-header"><h3>Inspection queue</h3><span class="status orange">${pending.length} waiting</span></div><div class="panel-body"><div class="table-wrap"><table><thead><tr><th>Receipt</th><th>Farmer</th><th>Crop</th><th>Net weight</th><th>Accepted</th><th>Rejected</th><th>Grade</th><th>Status</th></tr></thead><tbody>${db.deliveries.map(d=>`<tr><td>${d.receipt}</td><td>${d.farmerName}</td><td>${d.crop}</td><td>${d.net} kg</td><td>${d.accepted||"-"}</td><td>${d.rejected||"-"}</td><td>${d.grade||"-"}</td><td><span class="status ${d.inspected?"green":"orange"}">${d.inspected?"Inspected":"Awaiting"}</span></td></tr>`).join("")}</tbody></table></div></div></section>`;
}
function stockTable(rows) {
  if(!rows.length) return `<div class="empty-state">No available produce</div>`;
  return `<table><thead><tr><th>Batch</th><th>Crop</th><th>Grade</th><th>Farmer</th><th>Centre</th><th>Available</th><th>Reserved</th><th></th></tr></thead><tbody>${rows.map(b=>`<tr><td><strong>${b.number}</strong></td><td>${b.crop}</td><td>${b.grade}</td><td>${b.farmer}</td><td>${b.centre}</td><td>${b.available} kg</td><td>${b.reserved||0} kg</td><td><button class="table-action" data-action="batch" data-id="${b.id}">Trace</button></td></tr>`).join("")}</tbody></table>`;
}
function stock() {
  return pageHeader("Stock & batch tracking","Trace produce by batch, location and farmer",
    `<button class="secondary-btn" data-action="openModal" data-modal="loss">Record loss</button>`)+
  `<div class="cards-grid">${metric("Available stock",db.batches.reduce((a,b)=>a+b.available,0)+" kg","&#9633;","Ready to fulfill orders")}
  ${metric("Reserved stock",db.batches.reduce((a,b)=>a+(b.reserved||0),0)+" kg","&#9745;","Approved orders")}
  ${metric("Previously shipped",db.batches.reduce((a,b)=>a+(b.dispatched||0),0)+" kg","&#128666;","Historical stock total")}
  ${metric("Produce losses",db.losses.reduce((a,l)=>a+l.quantity,0)+" kg","&#9888;","Recorded losses")}</div>
  <section class="panel"><div class="panel-header"><h3>Produce batches</h3></div><div class="panel-body"><div class="table-wrap">${stockTable(db.batches)}</div></div></section>`;
}
async function loadOnlineRegistrations(farmersOnly=false) {
  const feedback=document.getElementById("onlineRegistrationFeedback");
  const rows=document.getElementById("onlineRegistrationRows");
  if(!feedback||!rows)return;
  feedback.textContent="Loading online registrations...";
  try {
    const {data,error}=await supabaseClient.functions.invoke("admin-users",{body:{action:"list"}});
    if(error)throw error;
    if(!Array.isArray(data?.users))throw new Error("The admin service returned an unexpected response.");
    const registrations=data.users.filter(account=>
      ["farmer","buyer","officer"].includes(account.requestedRole)&&
      (!farmersOnly||account.requestedRole==="farmer")
    );
    rows.innerHTML=registrations.length?registrations.map(account=>{
      const location=[account.district,account.sector,account.cell,account.village].filter(Boolean).join(", ")||"Not provided";
      const requestedRole=account.requestedRole[0].toUpperCase()+account.requestedRole.slice(1);
      return `<tr><td><strong>${escapeHtml(account.name||"Name not provided")}</strong></td><td>${escapeHtml(account.email||"")}</td>${farmersOnly?"":`<td>${escapeHtml(requestedRole)}</td>`}<td>${escapeHtml(account.phone||"Not provided")}</td><td>${escapeHtml(location)}</td><td><span class="status ${account.emailVerified?"green":"orange"}">${account.emailVerified?"Verified":"Unverified"}</span></td><td>${escapeHtml(formatAdminDate(account.createdAt))}</td></tr>`;
    }).join(""):`<tr><td colspan="${farmersOnly?6:7}">${farmersOnly?"No online farmer accounts registered yet.":"No online registrations yet."}</td></tr>`;
    const registrationLabel=farmersOnly?"farmer account":"registration";
    feedback.textContent=`${registrations.length} online ${registrationLabel}${registrations.length===1?"":"s"} loaded.`;
  } catch(error) {
    feedback.textContent=`Could not load ${farmersOnly?"online farmer accounts":"online registrations"}: ${error.message}`;
    rows.innerHTML=`<tr><td colspan="${farmersOnly?6:7}">Online registration list unavailable.</td></tr>`;
  }
}
function schedules() {
  const visible=session.role==="farmer"?db.schedules.filter(s=>s.farmerId===session.farmerId):db.schedules;
  return pageHeader("Collection schedules","Coordinate farmers and collection dates",
    session.role==="farmer"?"":`<button class="primary-btn" data-action="openModal" data-modal="schedule">+ Schedule collection</button>`)+
  `<section class="panel"><div class="panel-header"><h3>Upcoming collections</h3></div><div class="panel-body"><div class="table-wrap"><table><thead><tr><th>Date</th><th>Time</th><th>Farmer</th><th>Crop</th><th>Expected</th><th>Centre</th><th>Status</th></tr></thead><tbody>${visible.map(s=>`<tr><td>${s.date}</td><td>${s.time}</td><td>${s.farmer}</td><td>${s.crop}</td><td>${s.expected} kg</td><td>${s.centre}</td><td><span class="status ${statusClass(s.status)}">${s.status}</span></td></tr>`).join("")}</tbody></table></div></div></section>`;
}
function latestSeedFollowUp(distribution){
  const visits=Array.isArray(distribution.followUps)?distribution.followUps:[];
  return visits.reduce((latest,visit)=>!latest||visit.visitDate>latest.visitDate?visit:latest,null);
}
function seedFollowup(){return seedFollowUpPage(false);}
function myseeds(){return seedFollowUpPage(true);}
function seedFollowUpPage(ownOnly){
  let records=db.seedDistributions||[];
  if(ownOnly)records=records.filter(distribution=>distribution.farmerId===session.farmerId);
  const today=new Date().toISOString().slice(0,10);
  const due=records.filter(distribution=>{
    const latest=latestSeedFollowUp(distribution);
    return latest?.nextVisitDate&&latest.nextVisitDate<=today&&latest.stage!=="Harvested";
  }).length;
  const distributed=records.reduce((total,distribution)=>total+Number(distribution.quantityKg||0),0);
  const title=ownOnly?"My seed follow-up":"Seed distribution & follow-up";
  const subtitle=ownOnly?"Track seed issued to your farm and view field visits":"Issue seed to farmers and record planting progress";
  const createAction=ownOnly?"":`<button class="primary-btn" data-action="openModal" data-modal="seed">+ Record seed distribution</button>`;
  const farmerLinkNote=ownOnly&&!session.farmerId
    ? `<div class="panel"><div class="panel-body muted">Your account is not linked to a farmer record yet. Contact the cooperative manager to link your farm.</div></div>`
    : "";
  const rows=records.length?records.map(distribution=>{
    const latest=latestSeedFollowUp(distribution);
    const stage=latest?.stage||"Awaiting follow-up";
    return `<tr><td><strong>${escapeHtml(distribution.reference)}</strong></td>
      <td>${escapeHtml(distribution.farmerName)}</td>
      <td>${escapeHtml(distribution.crop)} · ${escapeHtml(distribution.variety)}</td>
      <td>${Number(distribution.quantityKg).toLocaleString()} kg</td>
      <td>${escapeHtml(distribution.issuedDate)}</td>
      <td>${escapeHtml(distribution.plantingDate||"Not recorded")}</td>
      <td><span class="status ${statusClass(stage)}">${escapeHtml(stage)}</span></td>
      <td>${escapeHtml(latest?.nextVisitDate||"Not scheduled")}</td>
      <td><button class="table-action" data-action="seedHistory" data-id="${escapeHtml(distribution.id)}">History</button>
        ${ownOnly?"":`<button class="table-action" data-action="openModal" data-modal="seedVisit" data-id="${escapeHtml(distribution.id)}">Record visit</button>`}</td></tr>`;
  }).join(""):`<tr><td colspan="9">No seed distributions recorded yet.</td></tr>`;
  return pageHeader(title,subtitle,createAction)+farmerLinkNote+
    `<div class="cards-grid">${metric("Farmers reached",new Set(records.map(distribution=>distribution.farmerId)).size,"&#9787;","With seed issued")}
      ${metric("Seed distributed",distributed.toLocaleString("en-US",{maximumFractionDigits:2})+" kg","&#127793;","Total issued")}
      ${metric("Follow-ups due",due,"&#9716;","Visits scheduled for today or earlier")}</div>
    <section class="panel"><div class="panel-header"><div><h3>${ownOnly?"My seed records":"Seed distributions"}</h3><p>Seed issue and follow-up history</p></div></div>
      <div class="panel-body"><div class="table-wrap"><table><thead><tr><th>Reference</th><th>Farmer</th><th>Crop & variety</th><th>Quantity</th><th>Issued</th><th>Planting date</th><th>Latest stage</th><th>Next visit</th><th>Actions</th></tr></thead><tbody>${rows}</tbody></table></div></div>
    </section>`;
}
function payments() {
  const isFarmer=session.role==="farmer";
  const visible=isFarmer?db.deliveries.filter(isCurrentFarmerDelivery):db.deliveries;
  const actions=isFarmer?"":`<button class="primary-btn" data-action="openModal" data-modal="payment">+ Record payment</button>`;
  const storagePaymentPanel=isFarmer?`<section class="panel"><div class="panel-header"><div><h3>My storage fee payments</h3><p>Payment information and verification status for your own storage requests.</p></div></div><div class="panel-body"><div class="table-wrap"><table><thead><tr><th>Product</th><th>Collection centre</th><th>Quantity</th><th>Storage fee</th><th>Method</th><th>Reference</th><th>Payment status</th><th>Action</th></tr></thead><tbody>${sharedDeliveryRequests.length?sharedDeliveryRequests.map(request=>{
    const canSubmitPayment=request.status==="awaiting_approval"&&["unpaid","rejected"].includes(request.payment_status);
    const paymentAction=canSubmitPayment
      ?`<button class="table-action" data-action="submitSharedDeliveryPayment" data-id="${escapeHtml(request.id)}">${request.payment_status==="rejected"?"Resubmit":"Submit"} payment details</button>`
      :request.status==="awaiting_approval"&&request.payment_status==="submitted"
        ?'<span class="muted">Waiting for verification</span>'
        :'<span class="muted">—</span>';
    return `<tr><td>${escapeHtml(request.crop)}</td><td>${escapeHtml(request.collection_centre)}</td><td>${Number(request.net_weight_kg).toLocaleString()} kg</td><td>${money(request.storage_fee_amount)}</td><td>${escapeHtml(request.payment_method||"—")}</td><td>${escapeHtml(request.payment_reference||"—")}</td><td><span class="status ${request.payment_status==="verified"?"green":request.payment_status==="rejected"?"red":"orange"}">${escapeHtml(deliveryPaymentStatus(request))}</span></td><td>${paymentAction}</td></tr>`;
  }).join(""):`<tr><td colspan="8">No storage payment records yet.</td></tr>`}</tbody></table></div></div></section>`:"";
  return pageHeader(isFarmer?"My payments":"Farmer payments",isFarmer?"View your storage-fee payment status and your own delivery balances":"Record payments and track outstanding balances",actions)+
  (isFarmer?sharedDataNotice()+storagePaymentPanel:"")+
  `<section class="panel"><div class="panel-header"><h3>Delivery balances</h3></div><div class="panel-body"><div class="table-wrap"><table><thead><tr><th>Farmer</th><th>Receipt</th><th>Amount due</th><th>Paid</th><th>Outstanding</th><th>Status</th><th></th></tr></thead><tbody>${visible.length?visible.map(d=>{const out=d.amount-d.paid,status=out<=0?"Fully paid":d.paid>0?"Partially paid":"Unpaid";return `<tr><td>${escapeHtml(d.farmerName)}</td><td>${escapeHtml(d.receipt)}</td><td>${money(d.amount)}</td><td>${money(d.paid)}</td><td><strong>${money(out)}</strong></td><td><span class="status ${statusClass(status)}">${escapeHtml(status)}</span></td><td><button class="table-action" data-action="statement" data-id="${escapeHtml(d.id)}">Statement</button></td></tr>`}).join(""):`<tr><td colspan="7">${isFarmer?"No delivery balances are linked to your account yet.":"No delivery balances found."}</td></tr>`}</tbody></table></div></div></section>`;
}
function mypayments(){return payments();}
function mydeliveries(){return deliveries();}
function myschedule(){return schedules().replace("Schedule collection","View schedule");}

function orders() {
  const visible=session.role==="buyer"?db.orders.filter(o=>o.buyerId===session.buyerId):db.orders;
  return pageHeader("Buyer orders","Review, approve and track buyer orders",
    `<button class="primary-btn" data-action="openModal" data-modal="order">+ Create order</button>`)+
  `<section class="panel"><div class="panel-header"><h3>All buyer orders</h3></div><div class="panel-body"><div class="table-wrap"><table><thead><tr><th>Order</th><th>Buyer</th><th>Crop</th><th>Grade</th><th>Quantity</th><th>Date</th><th>Status</th><th></th></tr></thead><tbody>${visible.map(o=>`<tr><td><strong>${o.number}</strong></td><td>${o.buyer}</td><td>${o.crop}</td><td>${o.grade}</td><td>${o.quantity} kg</td><td>${o.date}</td><td><span class="status ${statusClass(o.status)}">${o.status}</span></td><td>${o.status==="Pending"?`<button class="table-action" data-action="approveOrder" data-id="${o.id}">Approve</button> <button class="table-action" data-action="rejectOrder" data-id="${o.id}">Reject</button>`:"-"}</td></tr>`).join("")}</tbody></table></div></div></section>`;
}
function myorders(){return orders();}
function produce(){
  return pageHeader("Available produce","Produce ready for purchase")+
  `<section class="panel"><div class="panel-header"><h3>Available stock</h3><button class="primary-btn" data-action="openModal" data-modal="order">Place order</button></div><div class="panel-body"><div class="table-wrap">${stockTable(db.batches.filter(b=>b.available>0))}</div></div></section>`;
}
function reports(){
  return pageHeader("Reports & analytics","Filter, review and export cooperative performance",
    `<button class="secondary-btn" data-action="exportCsv" data-report="deliveries">Export CSV</button><button class="primary-btn" data-action="exportPdf" data-report="deliveries">Print PDF</button>`)+
  `<div class="panel"><div class="panel-body"><div class="toolbar"><input type="date" value="2026-12-01"><input type="date" value="2026-12-31"><select><option>All crops</option><option>Irish potatoes</option><option>Maize</option></select><select><option>All centres</option>${db.centres.map(c=>`<option>${c.name}</option>`).join("")}</select></div></div></div>
  <div class="cards-grid report-metrics">${metric("Collected",db.deliveries.reduce((a,d)=>a+d.accepted,0)+" kg","&#9878;","Accepted")
  }${metric("Rejected",db.deliveries.reduce((a,d)=>a+d.rejected,0)+" kg","&#9888;","Inspected")}
  ${metric("Sales",money(db.orders.filter(o=>o.status==="Approved").reduce((a,o)=>a+o.quantity*400,0)),"&#36;","Approved orders")}
  ${metric("Outstanding",money(db.deliveries.reduce((a,d)=>a+d.amount-d.paid,0)),"&#36;","Farmer balances")}</div>
  <section class="panel"><div class="panel-header"><h3>Produce collection by crop</h3></div><div class="panel-body"><div class="chart-bars">${["Irish potatoes","Maize","Vegetables","Beans"].map((c,i)=>{const h=[85,62,38,28][i];return `<div class="bar-group"><div class="bar" style="height:${h}%"></div><span class="bar-label">${c}</span></div>`}).join("")}</div></div></section>`;
}
function users(){
  if(session.role==="admin") return adminUsers();
  return pageHeader("Users & system settings","Manage accounts, roles and collection centres")+
  `<div class="split-grid"><section class="panel"><div class="panel-header"><h3>Sign-in accounts</h3></div><div class="panel-body"><p>Sign-in accounts are managed by a system administrator. Contact your administrator if you need an account or role change.</p><p class="muted">Use one account per person. Do not share administrator passwords.</p></div></section>${centresPanel()}</div>`;
}
function adminUsers(){
  return pageHeader("Administrator dashboard","Review registered farmers, update their details and manage account access")+
  `<section class="panel"><div class="panel-header"><div><h3>Registered accounts</h3><p>Changes apply to Supabase Authentication accounts.</p></div><button class="secondary-btn" data-action="refreshAdminAccounts">Refresh</button></div>
    <div class="panel-body"><p class="muted">Disabling blocks future sign-ins; an already-open session may remain active until its token expires. Cooperative records are still browser-local.</p><div id="adminAccountFeedback" class="muted" role="status" aria-live="polite">Loading registered accounts...</div>
      <div class="toolbar"><input id="adminAccountSearch" type="search" placeholder="Search name, email, phone or location" aria-label="Search registered accounts"><select id="adminAccountRole" aria-label="Filter registered accounts"><option value="">All accounts</option><option value="farmer">Registered farmers</option></select></div>
      <div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Phone</th><th>Farmer location</th><th>Email verified</th><th>Access</th><th>Registered</th><th>Last sign-in</th><th>Actions</th></tr></thead><tbody id="adminAccountRows"></tbody></table></div>
    </div>
  </section>
  <section class="panel"><div class="panel-header"><div><h3>Administrator activity</h3><p>Recent account changes made by administrators</p></div></div>
    <div class="table-wrap"><table><thead><tr><th>Action</th><th>Administrator</th><th>Account</th><th>Details</th><th>Date</th></tr></thead><tbody id="adminAuditRows"><tr><td colspan="5">Loading activity...</td></tr></tbody></table></div>
  </section>`;
}
function centresPanel(){
  return `<section class="panel"><div class="panel-header"><h3>Collection centres</h3><button class="table-action" data-action="openModal" data-modal="centre">+ Add</button></div><div class="panel-body table-wrap"><table><thead><tr><th>Centre</th><th>District</th><th>Capacity</th><th>Usage</th></tr></thead><tbody>${db.centres.map(c=>{const pct=Math.round(c.occupied/c.capacity*100);return `<tr><td>${escapeHtml(c.name)}</td><td>${escapeHtml(c.district)}</td><td>${c.capacity.toLocaleString()} kg</td><td><div class="stock-meter"><span style="width:${pct}%"></span></div><small>${pct}%</small></td></tr>`}).join("")}</tbody></table></div></section>`;
}
function centres(){
  return pageHeader("Collection centres","Manage cooperative storage locations",
    `<button class="primary-btn" data-action="openModal" data-modal="centre">+ Add centre</button>`)+
    centresPanel();
}
async function loadAdminAccounts(){
  const feedback=document.getElementById("adminAccountFeedback");
  if(!feedback)return;
  feedback.textContent="Loading registered accounts...";
  try{
    const {data,error}=await supabaseClient.functions.invoke("admin-users",{body:{action:"list"}});
    if(error)throw error;
    if(!Array.isArray(data?.users)||!Array.isArray(data?.auditLogs)){
      throw new Error("The admin service returned an unexpected response.");
    }
    adminAccounts=data.users;
    const accountRows=document.getElementById("adminAccountRows");
    const auditRows=document.getElementById("adminAuditRows");
    const visibleAccounts=adminAccounts;
    if(accountRows){
      accountRows.innerHTML=visibleAccounts.length
        ? visibleAccounts.map(renderAdminAccount).join("")
        : `<tr><td colspan="10">No registered accounts found.</td></tr>`;
    }
    if(auditRows){
      auditRows.innerHTML=data.auditLogs.length
        ? data.auditLogs.map(renderAdminAudit).join("")
        : `<tr><td colspan="5">No administrator actions recorded yet.</td></tr>`;
    }
    bindActionButtons(document,"users");
    bindAdminRoleControls();
    feedback.textContent=`${adminAccounts.length} account${adminAccounts.length===1?"":"s"} loaded.`;
    filterAdminAccounts();
  }catch(error){
    feedback.textContent="Could not load accounts: "+error.message;
    const accountRows=document.getElementById("adminAccountRows");
    const auditRows=document.getElementById("adminAuditRows");
    if(accountRows)accountRows.innerHTML=`<tr><td colspan="10">Account list unavailable.</td></tr>`;
    if(auditRows)auditRows.innerHTML=`<tr><td colspan="5">Activity unavailable.</td></tr>`;
  }
}
function renderAdminAccount(account){
  const roleOptions=Object.entries(roles).map(([role,label])=>
    `<option value="${role}" ${account.role===role?"selected":""}>${escapeHtml(label)}</option>`
  ).join("");
  const unassigned=Object.prototype.hasOwnProperty.call(roles,account.role)
    ? ""
    : `<option value="" selected disabled>${account.requestedRole==="officer"?"Officer requested · pending approval":"Unassigned"}</option>`;
  const farmerProfile=account.role==="farmer";
  const districtOptions=Object.keys(rwandaDistrictSectors).sort().map(district=>
    `<option value="${escapeHtml(district)}" ${district===account.district?"selected":""}>${escapeHtml(district)}</option>`
  ).join("");
  const sectorOptions=(rwandaDistrictSectors[account.district]||[]).map(sector=>
    `<option value="${escapeHtml(sector)}" ${sector===account.sector?"selected":""}>${escapeHtml(sector)}</option>`
  ).join("");
  const cells=Object.entries(rwandaLocations[account.district]?.[account.sector]||{});
  const selectedCell=cells.find(([,cell])=>cell.name===account.cell);
  const cellOptions=cells.map(([id,cell])=>
    `<option value="${escapeHtml(id)}" data-name="${escapeHtml(cell.name)}" ${selectedCell?.[0]===id?"selected":""}>${escapeHtml(cell.name)}</option>`
  ).join("");
  const villageOptions=(selectedCell?.[1].villages||[]).map(village=>
    `<option value="${escapeHtml(village.id)}" data-name="${escapeHtml(village.name)}" ${village.name===account.village?"selected":""}>${escapeHtml(village.name)}</option>`
  ).join("");
  const farmerLocation=`<div id="admin-farmer-fields-${escapeHtml(account.id)}" class="admin-farmer-fields${farmerProfile?"":" hidden"}">
    <label class="sr-only" for="admin-district-${escapeHtml(account.id)}">District</label><select id="admin-district-${escapeHtml(account.id)}" aria-label="Farmer district"><option value="">Select district</option>${districtOptions}</select>
    <label class="sr-only" for="admin-sector-${escapeHtml(account.id)}">Sector</label><select id="admin-sector-${escapeHtml(account.id)}" aria-label="Farmer sector" ${account.district?"":"disabled"}><option value="">Select sector</option>${sectorOptions}</select>
    <label class="sr-only" for="admin-cell-${escapeHtml(account.id)}">Cell</label><select id="admin-cell-${escapeHtml(account.id)}" aria-label="Farmer cell" ${account.sector?"":"disabled"}><option value="">Select cell</option>${cellOptions}</select>
    <label class="sr-only" for="admin-village-${escapeHtml(account.id)}">Village</label><select id="admin-village-${escapeHtml(account.id)}" aria-label="Farmer village" ${account.cell?"":"disabled"}><option value="">Select village</option>${villageOptions}</select>
  </div>`;
  return `<tr data-admin-account="${escapeHtml(account.id)}" data-admin-role="${escapeHtml(account.role||"")}">
    <td><input id="admin-name-${escapeHtml(account.id)}" type="text" maxlength="120" value="${escapeHtml(account.name)}" aria-label="Account name"></td>
    <td>${escapeHtml(account.email||"")}</td>
    <td><select class="admin-role" id="admin-role-${escapeHtml(account.id)}" data-id="${escapeHtml(account.id)}" aria-label="Account role">${unassigned}${roleOptions}</select></td>
    <td><input id="admin-phone-${escapeHtml(account.id)}" type="tel" maxlength="32" value="${escapeHtml(account.phone||"")}" aria-label="Farmer phone" ${farmerProfile?"":"disabled"}></td>
    <td>${farmerLocation}</td>
    <td><span class="status ${account.emailVerified?"green":"orange"}">${account.emailVerified?"Verified":"Unverified"}</span></td>
    <td><span class="status ${account.disabled?"red":"green"}">${account.disabled?"Disabled":"Active"}</span></td>
    <td>${escapeHtml(formatAdminDate(account.createdAt))}</td>
    <td>${escapeHtml(formatAdminDate(account.lastSignInAt))}</td>
    <td><button class="table-action" data-action="saveAdminAccount" data-id="${escapeHtml(account.id)}">Save</button>
      <button class="table-action" data-action="toggleAdminAccount" data-id="${escapeHtml(account.id)}">${account.disabled?"Restore":"Disable"}</button>
      ${account.role==="farmer"?`<button class="table-action danger-action" data-action="deleteAdminFarmer" data-id="${escapeHtml(account.id)}">Delete</button>`:""}</td>
  </tr>`;
}
function renderAdminAudit(entry){
  const actionLabels={
    account_updated:"Account updated",
    account_disabled:"Account disabled",
    account_restored:"Account restored",
    account_deleted:"Farmer account deleted"
  };
  const details=entry.details||{};
  const roleLabel=roles[details.role]||"Unknown role";
  const accessLabel=details.disabled?"Disabled":"Active";
  const detailsLabel=entry.action==="account_deleted"
    ? roleLabel
    : `${roleLabel} · ${accessLabel}`;
  return `<tr><td>${escapeHtml(actionLabels[entry.action]||"Account activity")}</td>
    <td>${escapeHtml(entry.actor_email||"Unknown administrator")}</td>
    <td>${escapeHtml(entry.target_email||"Account unavailable")}</td>
    <td>${escapeHtml(detailsLabel)}</td>
    <td>${escapeHtml(formatAdminDate(entry.created_at))}</td></tr>`;
}
function formatAdminDate(value){
  if(!value)return "Never";
  const date=new Date(value);
  return Number.isNaN(date.getTime())?"Unknown":date.toLocaleString();
}
function filterAdminAccounts(){
  const search=document.getElementById("adminAccountSearch");
  if(!search)return;
  const query=search.value.trim().toLowerCase();
  const roleFilter=document.getElementById("adminAccountRole")?.value||"";
  document.querySelectorAll("#adminAccountRows tr[data-admin-account]").forEach(row=>{
    const rowValues=[row.textContent,...Array.from(row.querySelectorAll("input"),input=>input.value)];
    const matchesSearch=rowValues.join(" ").toLowerCase().includes(query);
    row.style.display=matchesSearch&&(!roleFilter||row.dataset.adminRole===roleFilter)?"":"none";
  });
}
function bindAdminRoleControls(){
  document.querySelectorAll(".admin-role").forEach(roleSelect=>{
    roleSelect.onchange=()=>{
      const farmerFields=document.getElementById("admin-farmer-fields-"+roleSelect.dataset.id);
      if(farmerFields)farmerFields.classList.toggle("hidden",roleSelect.value!=="farmer");
      const phone=document.getElementById("admin-phone-"+roleSelect.dataset.id);
      if(phone)phone.disabled=roleSelect.value!=="farmer";
    };
  });
  document.querySelectorAll("select[id^='admin-district-']").forEach(districtSelect=>{
    const id=districtSelect.id.replace("admin-district-","");
    const sectorSelect=document.getElementById("admin-sector-"+id);
    bindLocationCascade(
      districtSelect,
      sectorSelect,
      document.getElementById("admin-cell-"+id),
      document.getElementById("admin-village-"+id)
    );
  });
}
async function saveAdminAccount(id,toggleAccess){
  const account=adminAccounts.find(item=>item.id===id);
  if(!account)return toast("Account no longer exists. Refresh the list.");
  const fullName=document.getElementById("admin-name-"+id).value.trim();
  const role=document.getElementById("admin-role-"+id).value;
  const disabled=toggleAccess?!account.disabled:account.disabled;
  if(!fullName||!role)return toast("Enter a name and select a role.");
  const farmerProfile=role==="farmer"?{
    phone:document.getElementById("admin-phone-"+id).value.trim(),
    district:document.getElementById("admin-district-"+id).value.trim(),
    sector:document.getElementById("admin-sector-"+id).value.trim(),
    cell:selectedOptionName(document.getElementById("admin-cell-"+id)),
    village:selectedOptionName(document.getElementById("admin-village-"+id))
  }:null;
  if(farmerProfile&&Object.values(farmerProfile).some(value=>!value)){
    return toast("Complete the farmer phone number and district, sector, cell, and village.");
  }
  if(toggleAccess&&disabled&&!window.confirm(`Disable access for ${account.email}?`))return;
  const feedback=document.getElementById("adminAccountFeedback");
  feedback.textContent="Saving account changes...";
  try{
    const {error}=await supabaseClient.functions.invoke("admin-users",{body:{
      action:"update",userId:id,fullName,role,disabled,farmerProfile
    }});
    if(error)throw error;
    toast(toggleAccess?(disabled?"Account disabled":"Account restored"):"Account updated");
    await loadAdminAccounts();
  }catch(error){
    feedback.textContent="Could not save account changes: "+error.message;
    toast("Account update failed");
  }
}
async function deleteAdminFarmer(id){
  const account=adminAccounts.find(item=>item.id===id);
  if(!account||account.role!=="farmer")return toast("Farmer account no longer exists. Refresh the list.");
  if(!window.confirm(`Permanently delete the farmer sign-in account for ${account.name} (${account.email})? This cannot be undone.`))return;
  const feedback=document.getElementById("adminAccountFeedback");
  feedback.textContent="Deleting farmer account...";
  try{
    const {error}=await supabaseClient.functions.invoke("admin-users",{body:{action:"delete",userId:id}});
    if(error)throw error;
    toast("Farmer sign-in account deleted");
    await loadAdminAccounts();
  }catch(error){
    feedback.textContent="Could not delete farmer account: "+error.message;
    toast("Farmer account deletion failed");
  }
}
function openModal(type,id){
  if(type==="payment"&&session.role==="farmer")return toast("Farmer payment history is read-only. Use My Deliveries to submit a storage request.");
  let title="",body="",footer="";
  if(type==="farmerProfile"){
    const linkedFarmer=db.farmers.find(farmer=>farmer.id===session.farmerId);
    const previous=(db.farmerSubmissions||[]).find(submission=>submission.userId===session.id);
    const value=previous||linkedFarmer||{};
    title="Complete farmer record";
    body=`<div class="form-grid">
      <div class="field"><label for="mName">Full name *</label><input id="mName" maxlength="120" value="${escapeHtml(value.name||session.name||"")}" required></div>
      <div class="field"><label for="mPhone">Phone number *</label><input id="mPhone" type="tel" value="${escapeHtml(value.phone||"")}" required></div>
      <div class="field"><label for="mDistrict">District *</label><select id="mDistrict" required></select></div>
      <div class="field"><label for="mSector">Sector *</label><select id="mSector" required disabled></select></div>
      <div class="field"><label for="mCell">Cell *</label><select id="mCell" required disabled></select></div>
      <div class="field"><label for="mVillage">Village *</label><select id="mVillage" required disabled></select></div>
      <div class="field"><label for="mCrops">Crops grown *</label><input id="mCrops" value="${escapeHtml(value.crops||"")}" placeholder="Irish potatoes, maize" required></div>
      <div class="field"><label for="mCentre">Preferred collection centre</label><select id="mCentre"><option value="">Select centre</option>${db.centres.map(centre=>`<option ${value.centre===centre.name?"selected":""}>${escapeHtml(centre.name)}</option>`).join("")}</select></div>
    </div>`;
  }else if(type==="farmer"){
    title="Register farmer";
    body=`<div class="form-grid"><div class="field"><label for="mName">Farmer name *</label><input id="mName" maxlength="120" required></div><div class="field"><label for="mPhone">Phone number *</label><input id="mPhone" type="tel" autocomplete="tel" required></div><div class="field"><label for="mDistrict">District *</label><select id="mDistrict" required></select></div><div class="field"><label for="mSector">Sector *</label><select id="mSector" required disabled></select></div><div class="field"><label for="mCell">Cell *</label><select id="mCell" required disabled></select></div><div class="field"><label for="mVillage">Village *</label><select id="mVillage" required disabled></select></div><div class="field"><label for="mCentre">Collection centre *</label><select id="mCentre" required>${db.centres.map(c=>`<option>${c.name}</option>`).join("")}</select></div><div class="field"><label for="mCrops">Crops grown</label><input id="mCrops" placeholder="Irish potatoes, maize"></div></div>`;
  }else if(type==="delivery"){
    title=session.role==="farmer"?"Request product storage":"Record produce delivery";
    const farmerField=session.role==="farmer"?"":`<div class="field"><label>Farmer ID *</label><select id="mFarmer">${db.farmers.map(f=>`<option value="${f.id}">${f.code} - ${f.name}</option>`).join("")}</select></div>`;
    const centreField=session.role==="farmer"
      ?`<div class="field"><label for="mCentre">Company / collection centre where product is stored *</label><input id="mCentre" maxlength="120" placeholder="Enter company or collection centre" required></div>`
      :`<div class="field"><label for="mCentre">Collection centre *</label><select id="mCentre">${db.centres.map(c=>`<option>${escapeHtml(c.name)}</option>`).join("")}</select></div>`;
    const farmerQuantityField=session.role==="farmer"
      ?`<div class="field"><label for="mStorageQuantity">Quantity to store (kg) *</label><input id="mStorageQuantity" type="number" min="0.01" step="0.01" placeholder="For example, 25" required></div>`
      :`<div class="field"><label for="mGross">Gross weight (kg) *</label><input id="mGross" type="number" min="0.01" step="0.01" value="220" required></div><div class="field"><label for="mContainer">Container weight (kg) *</label><input id="mContainer" type="number" min="0" step="0.01" value="20" required></div><div class="field"><label for="mNet">Net weight (kg)</label><input id="mNet" type="number" readonly></div>`;
    const feeSummary=session.role==="farmer"
      ?`<div class="delivery-fee-summary"><span>Estimated storage fee</span><strong id="mStorageFee">${money(0)}</strong><small>Calculated as requested kilograms × ${money(STORAGE_FEE_PER_KG)} per kg.</small></div>`
      :"";
    body=`<div class="form-grid">${farmerField}<div class="field"><label for="mCrop">Product type *</label><select id="mCrop" required><option>Irish potatoes</option><option>Maize</option><option>Beans</option><option>Vegetables</option><option>Rice</option><option>Sorghum</option><option>Other</option></select></div><div class="field"><label for="mVariety">Variety *</label><input id="mVariety" maxlength="120" value="Kinigi" required></div>${centreField}${farmerQuantityField}<div class="field"><label for="mDate">${session.role==="farmer"?"Planned delivery date *":"Delivery date *"}</label><input id="mDate" type="date" value="${new Date().toISOString().slice(0,10)}" required></div>${feeSummary}</div>`;
  }else if(type==="storagePayment"){
    const request=sharedDeliveryRequests.find(item=>item.id===id&&item.farmer_user_id===session.id);
    if(!request||request.status!=="awaiting_approval"||!["unpaid","rejected"].includes(request.payment_status)){
      return toast("This request is not waiting for payment details. Refresh and try again.");
    }
    title="Submit storage payment details";
    body=`<input id="mStorageRequestId" type="hidden" value="${escapeHtml(request.id)}"><p>Storage fee for ${escapeHtml(request.crop)} (${Number(request.net_weight_kg).toLocaleString()} kg): <strong>${money(request.storage_fee_amount)}</strong></p><div class="form-grid"><div class="field"><label for="mStoragePaymentMethod">Payment method *</label><select id="mStoragePaymentMethod" required><option>Cash</option><option>Bank transfer</option><option>Mobile money</option></select></div><div class="field"><label for="mStoragePaymentReference">Transaction or receipt reference *</label><input id="mStoragePaymentReference" maxlength="120" required placeholder="Enter the payment reference"></div></div><p class="muted">Submit the reference after paying. An administrator will verify the payment before approving delivery.</p>`;
  }else if(type==="inspection"){
    title="Record quality inspection";
    body=`<div class="form-grid"><div class="field"><label>Delivery *</label><select id="mDelivery">${db.deliveries.map(d=>`<option value="${d.id}">${d.receipt} - ${d.farmerName}</option>`).join("")}</select></div><div class="field"><label>Quality grade *</label><select id="mGrade"><option>A</option><option>B</option><option>C</option></select></div><div class="field"><label>Accepted weight (kg) *</label><input id="mAccepted" type="number" min="0" value="190"></div><div class="field"><label>Rejected weight (kg) *</label><input id="mRejected" type="number" min="0" value="10"></div><div class="field"><label>Rejection reason</label><textarea id="mReason" placeholder="Required when rejected weight is above zero"></textarea></div><div class="field"><label>Net weight reference (kg)</label><input id="mNetRef" type="number" readonly></div></div>`;
  }else if(type==="payment"){
    title="Record farmer payment";
    body=`<div class="form-grid"><div class="field"><label>Delivery *</label><select id="mDelivery">${db.deliveries.map(d=>`<option value="${d.id}">${d.receipt} - ${d.farmerName}</option>`).join("")}</select></div><div class="field"><label>Amount (RWF) *</label><input id="mAmount" type="number" min="1" value="35000"></div><div class="field"><label>Payment date *</label><input id="mDate" type="date" value="${new Date().toISOString().slice(0,10)}"></div><div class="field"><label>Method *</label><select id="mMethod"><option>Cash</option><option>Bank transfer</option><option>Mobile money</option></select></div><div class="field"><label>Reference number *</label><input id="mReference" value="PMT-${Date.now().toString().slice(-6)}"></div></div>`;
  }else if(type==="order"){
    title="Create buyer order";
    body=`<div class="form-grid"><div class="field"><label>Buyer *</label><select id="mBuyer">${db.buyers.map(b=>`<option value="${b.id}">${b.name}</option>`).join("")}</select></div><div class="field"><label>Crop *</label><select id="mCrop"><option>Irish potatoes</option><option>Maize</option><option>Beans</option><option>Vegetables</option></select></div><div class="field"><label>Grade *</label><select id="mGrade"><option>A</option><option>B</option><option>C</option></select></div><div class="field"><label>Quantity (kg) *</label><input id="mQuantity" type="number" min="1" value="100"></div></div>`;
  }else if(type==="schedule"){
    title="Schedule farmer collection";
    body=`<div class="form-grid"><div class="field"><label>Farmer *</label><select id="mFarmer">${db.farmers.map(f=>`<option value="${f.id}">${f.name}</option>`).join("")}</select></div><div class="field"><label>Crop *</label><select id="mCrop"><option>Irish potatoes</option><option>Maize</option><option>Beans</option><option>Vegetables</option></select></div><div class="field"><label>Expected quantity (kg)</label><input id="mQuantity" type="number" min="1" value="200"></div><div class="field"><label>Collection centre</label><select id="mCentre">${db.centres.map(c=>`<option>${c.name}</option>`).join("")}</select></div><div class="field"><label>Date *</label><input id="mDate" type="date" value="${new Date().toISOString().slice(0,10)}"></div><div class="field"><label>Time *</label><input id="mTime" type="time" value="09:00"></div></div>`;
  }else if(type==="loss"){
    title="Record produce loss";
    body=`<div class="form-grid"><div class="field"><label>Batch *</label><select id="mBatch">${db.batches.map(b=>`<option value="${b.id}">${b.number} - ${b.available} kg</option>`).join("")}</select></div><div class="field"><label>Quantity (kg) *</label><input id="mQuantity" type="number" min="1"></div><div class="field"><label>Reason *</label><select id="mReason"><option>Spoilage</option><option>Damage</option><option>Pest infestation</option><option>Missing stock</option></select></div><div class="field"><label>Approval reference</label><input id="mApproval" value="MGR-${Date.now().toString().slice(-4)}"></div></div>`;
  }else if(type==="centre"){
    title="Register collection centre";
    body=`<div class="form-grid"><div class="field"><label>Centre name *</label><input id="mName"></div><div class="field"><label>District *</label><input id="mDistrict"></div><div class="field"><label>Storage capacity (kg) *</label><input id="mCapacity" type="number" min="1"></div></div>`;
  }else if(type==="seed"){
    const activeFarmers=db.farmers.filter(farmer=>farmer.status==="Active");
    if(!activeFarmers.length)return toast("Add an active farmer before recording seed distribution");
    title="Record seed distribution";
    body=`<div class="form-grid"><div class="field"><label>Farmer *</label><select id="mSeedFarmer" required>${activeFarmers.map(farmer=>`<option value="${escapeHtml(farmer.id)}">${escapeHtml(farmer.code)} - ${escapeHtml(farmer.name)}</option>`).join("")}</select></div>
      <div class="field"><label>Crop *</label><select id="mSeedCrop" required><option>Maize</option><option>Beans</option><option>Irish potatoes</option><option>Rice</option><option>Sorghum</option><option>Vegetables</option><option>Other</option></select></div>
      <div class="field"><label>Seed variety *</label><input id="mSeedVariety" maxlength="120" required></div>
      <div class="field"><label>Quantity issued (kg) *</label><input id="mSeedQuantity" type="number" min="0.1" step="0.1" required></div>
      <div class="field"><label>Issue date *</label><input id="mSeedIssuedDate" type="date" value="${new Date().toISOString().slice(0,10)}" required></div>
      <div class="field"><label>Planned planting date</label><input id="mSeedPlantingDate" type="date"></div></div>`;
  }else if(type==="seedVisit"){
    const distribution=(db.seedDistributions||[]).find(item=>item.id===id);
    if(!distribution)return toast("Seed distribution not found. Refresh and try again.");
    title=`Follow-up: ${escapeHtml(distribution.reference)}`;
    body=`<input id="mSeedDistributionId" type="hidden" value="${escapeHtml(distribution.id)}"><p class="muted">${escapeHtml(distribution.farmerName)} · ${escapeHtml(distribution.crop)} (${escapeHtml(distribution.variety)})</p>
      <div class="form-grid"><div class="field"><label>Visit date *</label><input id="mSeedVisitDate" type="date" value="${new Date().toISOString().slice(0,10)}" required></div>
      <div class="field"><label>Growth stage *</label><select id="mSeedStage"><option>Not planted</option><option>Sown</option><option>Germinating</option><option>Growing</option><option>Flowering</option><option>Harvested</option><option>Needs support</option></select></div>
      <div class="field"><label>Germination rate (%)</label><input id="mSeedGermination" type="number" min="0" max="100" step="0.1" placeholder="Optional"></div>
      <div class="field"><label>Next visit date</label><input id="mSeedNextVisit" type="date"></div>
      <div class="field"><label>Observations *</label><textarea id="mSeedNotes" maxlength="1000" required placeholder="Crop condition, issues, or support needed"></textarea></div></div>`;
  }
  const submitLabel=type==="farmerProfile"?"Submit for administrator":type==="delivery"&&session.role==="farmer"?"Send storage request":type==="storagePayment"?"Submit payment details":"Save";
  footer=`<button class="secondary-btn" data-action="closeModal">Cancel</button><button class="primary-btn" data-action="submitModal" data-type="${type}">${submitLabel}</button>`;
  document.getElementById("modalRoot").innerHTML=`<div class="modal-backdrop"><div class="modal"><div class="modal-header"><h3>${title}</h3><button class="modal-close" data-action="closeModal">×</button></div><div class="modal-body">${body}</div><div class="modal-footer">${footer}</div></div></div>`;
  if(type==="farmer"||type==="farmerProfile")bindLocationCascade(
    document.getElementById("mDistrict"),
    document.getElementById("mSector"),
    document.getElementById("mCell"),
    document.getElementById("mVillage")
  );
  if(type==="farmerProfile"){
    const district=document.getElementById("mDistrict");
    const sector=document.getElementById("mSector");
    const cell=document.getElementById("mCell");
    const village=document.getElementById("mVillage");
    const profileValue=farmerSubmissionForSession()||db.farmers.find(farmer=>farmer.id===session.farmerId)||{};
    const selectedCell=Object.entries(rwandaLocations[profileValue.district]?.[profileValue.sector]||{}).find(([,item])=>item.name===profileValue.cell)?.[0]||"";
    const selectedVillage=(rwandaLocations[profileValue.district]?.[profileValue.sector]?.[selectedCell]?.villages||[]).find(item=>item.name===profileValue.village)?.id||"";
    populateDistrictSelect(district,"Select district",profileValue.district||"");
    populateSectorSelect(sector,profileValue.district||"","Select sector",profileValue.sector||"");
    populateCellSelect(cell,profileValue.district||"",profileValue.sector||"",selectedCell);
    populateVillageSelect(village,profileValue.district||"",profileValue.sector||"",selectedCell,selectedVillage);
    bindLocationCascade(district,sector,cell,village);
  }
  if(type==="delivery"&&session.role==="farmer"){
    const quantity=document.getElementById("mStorageQuantity");
    const fee=document.getElementById("mStorageFee");
    quantity.oninput=()=>{fee.textContent=money(Number(quantity.value||0)*STORAGE_FEE_PER_KG);};
  }else if(type==="delivery"){
    const calc=()=>{const g=Number(document.getElementById("mGross").value||0),c=Number(document.getElementById("mContainer").value||0);document.getElementById("mNet").value=Math.max(0,g-c);};
    document.getElementById("mGross").oninput=calc;document.getElementById("mContainer").oninput=calc;calc();
  }
  if(type==="inspection"){const d=db.deliveries.find(x=>x.id===document.getElementById("mDelivery").value);document.getElementById("mNetRef").value=d?.net||0;document.getElementById("mDelivery").onchange=e=>{const x=db.deliveries.find(y=>y.id===e.target.value);document.getElementById("mNetRef").value=x?.net||0;document.getElementById("mAccepted").value=x?.accepted||0;document.getElementById("mRejected").value=x?.rejected||0};}
  bindActionButtons(document.getElementById("modalRoot"),currentPage);
}
function closeModal(){document.getElementById("modalRoot").innerHTML="";}

async function submitSharedDeliveryRequest() {
  const quantity=Number(m("mStorageQuantity"));
  const crop=m("mCrop"),variety=m("mVariety"),centre=m("mCentre"),deliveryDate=m("mDate");
  if(!crop||!variety||!centre||!deliveryDate||!Number.isFinite(quantity)||quantity<=0){
    return toast("Complete the product, collection centre, planned date, and a valid quantity");
  }
  try {
    const {data,error}=await supabaseClient.from("farmer_delivery_requests").insert({
      crop,variety,collection_centre:centre,gross_weight_kg:quantity,
      container_weight_kg:0,delivery_date:deliveryDate
    }).select("*").single();
    if(error)throw error;
    closeModal();
    const refreshError=await refreshSharedData();
    renderPage(currentPage);
    if(refreshError){
      toast(`Delivery submitted, but status refresh failed: ${refreshError.message}`);
      return;
    }
    toast(`Storage request sent for ${quantity.toLocaleString()} kg. Estimated fee: ${money(data.storage_fee_amount)}.`);
  } catch(error) {
    toast("Could not send storage request: "+error.message);
  }
}

async function submitSharedDeliveryPayment() {
  const id=m("mStorageRequestId");
  const method=m("mStoragePaymentMethod");
  const reference=m("mStoragePaymentReference").trim();
  const request=sharedDeliveryRequests.find(item=>item.id===id);
  if(!request||request.farmer_user_id!==session.id||request.status!=="awaiting_approval"||!["unpaid","rejected"].includes(request.payment_status)){
    return toast("This request is no longer waiting for payment. Refresh and try again.");
  }
  if(!method||!reference)return toast("Enter the payment method and transaction or receipt reference");
  try {
    const {error}=await supabaseClient.from("farmer_delivery_requests")
      .update({payment_method:method,payment_reference:reference,payment_status:"submitted"})
      .eq("id",id).eq("status","awaiting_approval").in("payment_status",["unpaid","rejected"]).select("id").single();
    if(error)throw error;
    closeModal();
    const refreshError=await refreshSharedData();
    renderPage(currentPage);
    if(refreshError){
      toast(`Payment details submitted, but status refresh failed: ${refreshError.message}`);
      return;
    }
    toast("Payment details submitted. The administrator will verify payment before approving delivery.");
  } catch(error) {
    toast("Could not submit payment details: "+error.message);
  }
}

async function updateSharedDeliveryStatus(id,status) {
  const allowedTransitions={
    approve:{role:"admin",from:"awaiting_approval",to:"approved_awaiting_delivery"},
    send:{role:"farmer",from:"approved_awaiting_delivery",to:"awaiting_confirmation"},
    confirm:{role:"admin",from:"awaiting_confirmation",to:"confirmed"}
  };
  const transition=allowedTransitions[status];
  if(!transition||session.role!==transition.role)return toast("You are not authorized to update this storage request");
  const request=sharedDeliveryRequests.find(item=>item.id===id);
  if(!request||request.status!==transition.from)return toast("This storage request has already changed. Refresh and try again.");
  if(status==="approve"&&request.payment_status!=="verified")return toast("The storage payment must be verified before this request can be approved.");
  try {
    const {error}=await supabaseClient.from("farmer_delivery_requests")
      .update({status:transition.to}).eq("id",id).eq("status",transition.from).select("id").single();
    if(error)throw error;
    const refreshError=await refreshSharedData();
    renderPage(currentPage);
    if(refreshError){
      toast(`Request updated, but status refresh failed: ${refreshError.message}`);
      return;
    }
    const messages={
      approve:"Request approved. The farmer has been notified to send the product.",
      send:"Product marked as sent. The administrator has been notified to confirm receipt.",
      confirm:"Product receipt confirmed. The farmer has been notified."
    };
    toast(messages[status]);
  } catch(error) {
    toast("Could not update storage request: "+error.message);
  }
}

async function updateSharedDeliveryPaymentStatus(id,paymentStatus) {
  if(session.role!=="admin"||!["verified","rejected"].includes(paymentStatus))return toast("You are not authorized to review this payment");
  const request=sharedDeliveryRequests.find(item=>item.id===id);
  if(!request||request.status!=="awaiting_approval"||request.payment_status!=="submitted")return toast("This payment has already changed. Refresh and try again.");
  try {
    const {error}=await supabaseClient.from("farmer_delivery_requests")
      .update({payment_status:paymentStatus}).eq("id",id).eq("status","awaiting_approval").eq("payment_status","submitted").select("id").single();
    if(error)throw error;
    const refreshError=await refreshSharedData();
    renderPage(currentPage);
    if(refreshError){
      toast(`Payment updated, but status refresh failed: ${refreshError.message}`);
      return;
    }
    toast(paymentStatus==="verified"?"Payment verified. The request can now be approved.":"Payment rejected. The farmer has been notified to resubmit.");
  } catch(error) {
    toast("Could not review storage payment: "+error.message);
  }
}

function verifySharedDeliveryPayment(id) {
  return updateSharedDeliveryPaymentStatus(id,"verified");
}
function rejectSharedDeliveryPayment(id) {
  return updateSharedDeliveryPaymentStatus(id,"rejected");
}
function approveSharedDelivery(id) {
  return updateSharedDeliveryStatus(id,"approve");
}
function markSharedProductSent(id) {
  return updateSharedDeliveryStatus(id,"send");
}
async function confirmSharedDelivery(id) {
  return updateSharedDeliveryStatus(id,"confirm");
}

function submitModal(type){
  if(type==="delivery"&&session.role==="farmer")return submitSharedDeliveryRequest();
  if(type==="storagePayment")return submitSharedDeliveryPayment();
  if(type==="payment"&&session.role==="farmer")return toast("Farmers cannot record cooperative payments.");
  let activityText="";
  if(type==="farmerProfile"){
    if(["mName","mPhone","mDistrict","mSector","mCell","mVillage","mCrops"].some(id=>!m(id))){
      return toast("Please complete all required farmer information fields");
    }
    db.farmerSubmissions=db.farmerSubmissions||[];
    const existing=db.farmerSubmissions.find(submission=>submission.userId===session.id);
    const submission={
      id:existing?.id||"fs"+Date.now(),
      farmerId:existing?.farmerId||session.farmerId||null,
      userId:session.id,
      email:session.email,
      name:m("mName"),
      phone:m("mPhone"),
      district:m("mDistrict"),
      sector:m("mSector"),
      cell:selectedOptionName(document.getElementById("mCell")),
      village:selectedOptionName(document.getElementById("mVillage")),
      crops:m("mCrops"),
      centre:m("mCentre")||"",
      status:"Submitted",
      submittedAt:new Date().toISOString()
    };
    if(existing)Object.assign(existing,submission);else db.farmerSubmissions.unshift(submission);
    db.notifications.unshift({id:"n"+Date.now(),title:"Farmer record submitted",text:`${submission.name} submitted complete registration information`,time:"Just now",type:"info"});
    activityText=`Farmer record submitted by ${submission.name}`;
  }else if(type==="farmer"){
    if(["mName","mPhone","mDistrict","mSector","mCell","mVillage","mCentre"].some(id=>!m(id)))return toast("Please complete all required farmer and location fields");
    const code="F"+String(db.farmers.length+1).padStart(3,"0");
    db.farmers.push({id:"f"+Date.now(),code,name:m("mName"),phone:m("mPhone"),district:m("mDistrict"),sector:m("mSector"),cell:selectedOptionName(document.getElementById("mCell")),village:selectedOptionName(document.getElementById("mVillage")),centre:m("mCentre"),crops:m("mCrops")||"Not recorded",status:"Active"});
  }else if(type==="delivery"){
    const gross=Number(m("mGross")),container=Number(m("mContainer")),net=gross-container;
    if(gross<=0||container<0||net<=0)return toast("Gross weight must exceed container weight");
    const submission=session.role==="farmer"?farmerSubmissionForSession():null;
    const f=session.role==="farmer"
      ? db.farmers.find(x=>x.id===session.farmerId)||submission
      : db.farmers.find(x=>x.id===m("mFarmer"));
    if(session.role==="farmer"&&!f)return toast("Complete and submit your farmer profile before submitting a delivery.");
    const count=db.deliveries.length+1,receipt="RC-2026-"+String(count).padStart(3,"0");
    const submittedByFarmer=session.role==="farmer";
    const d={id:"d"+Date.now(),receipt,farmerId:f.id||`pending:${submission.id}`,farmerCode:f.code||"Pending",farmerName:f.name,crop:m("mCrop"),variety:m("mVariety"),centre:m("mCentre"),gross,container,net,accepted:0,rejected:0,grade:"",price:Number(db.prices.find(p=>p.crop===m("mCrop")&&p.status==="Approved")?.price||0),amount:0,paid:0,status:submittedByFarmer?"Awaiting confirmation":"Awaiting inspection",date:m("mDate"),inspected:false,receiptConfirmed:!submittedByFarmer,submittedBy:submittedByFarmer?session.name:"",submittedByUserId:submittedByFarmer?session.id:null};
    if(submittedByFarmer){
      db.notifications.unshift({id:"n"+Date.now(),title:"Product delivery submitted",text:`${f.name} submitted ${net} kg of ${m("mCrop")}`,time:"Just now",type:"info"});
      activityText=`${f.name} submitted product delivery ${receipt}`;
    }
    db.deliveries.unshift(d);
  }else if(type==="inspection"){
    const d=db.deliveries.find(x=>x.id===m("mDelivery")),accepted=Number(m("mAccepted")),rejected=Number(m("mRejected"));
    if(accepted+rejected!==d.net)return toast(`Accepted + rejected must equal ${d.net} kg`);
    if(rejected>0&&!m("mReason"))return toast("A rejection reason is required");
    d.accepted=accepted;d.rejected=rejected;d.grade=m("mGrade");d.inspected=true;d.status="Confirmed";d.amount=accepted*d.price;
    db.batches.unshift({id:"bch"+Date.now(),number:"BCH-2026-"+String(db.batches.length+1).padStart(3,"0"),deliveryId:d.id,farmer:d.farmerName,crop:d.crop,grade:d.grade,quantity:accepted,reserved:0,dispatched:0,available:accepted,centre:d.centre,date:d.date});
  }else if(type==="payment"){
    const d=db.deliveries.find(x=>x.id===m("mDelivery")),amount=Number(m("mAmount")),out=d.amount-d.paid;
    if(amount<=0||amount>out)return toast(`Payment must be between RWF 1 and ${out.toLocaleString()}`);
    if(db.payments.some(p=>p.reference===m("mReference")))return toast("This payment reference was already used");
    d.paid+=amount;
    db.payments.unshift({id:"p"+Date.now(),deliveryId:d.id,farmer:d.farmerName,amount,date:m("mDate"),method:m("mMethod"),reference:m("mReference")});
  }else if(type==="order"){
    const buyer=db.buyers.find(b=>b.id===m("mBuyer")),quantity=Number(m("mQuantity"));
    const available=db.batches.filter(b=>b.crop===m("mCrop")&&b.grade===m("mGrade")).reduce((a,b)=>a+b.available-b.reserved,0);
    if(quantity>available)return toast(`Only ${available} kg is currently available`);
    db.orders.unshift({id:"o"+Date.now(),number:"ORD-2026-"+String(db.orders.length+1).padStart(3,"0"),buyerId:buyer.id,buyer:buyer.name,crop:m("mCrop"),grade:m("mGrade"),quantity,status:"Pending",date:new Date().toISOString().slice(0,10)});
  }else if(type==="schedule"){
    const f=db.farmers.find(x=>x.id===m("mFarmer"));
    db.schedules.unshift({id:"s"+Date.now(),farmerId:f.id,farmer:f.name,crop:m("mCrop"),expected:Number(m("mQuantity")),centre:m("mCentre"),date:m("mDate"),time:m("mTime"),status:"Scheduled"});
  }else if(type==="loss"){
    const b=db.batches.find(x=>x.id===m("mBatch")),qty=Number(m("mQuantity"));
    if(qty<=0||qty>b.available)return toast("Loss quantity exceeds available stock");
    b.available-=qty;
    db.losses.unshift({id:"l"+Date.now(),batchId:b.id,batch:b.number,quantity:qty,reason:m("mReason"),approval:m("mApproval"),date:new Date().toISOString().slice(0,10)});
  }else if(type==="centre"){
    if(!m("mName")||!m("mDistrict")||Number(m("mCapacity"))<=0)return toast("Complete all centre fields");
    db.centres.push({id:"c"+Date.now(),name:m("mName"),district:m("mDistrict"),capacity:Number(m("mCapacity")),occupied:0,active:true});
  }else if(type==="seed"){
    const farmer=db.farmers.find(item=>item.id===m("mSeedFarmer"));
    const crop=m("mSeedCrop"),variety=m("mSeedVariety"),quantityKg=Number(m("mSeedQuantity"));
    const issuedDate=m("mSeedIssuedDate"),plantingDate=m("mSeedPlantingDate");
    if(!farmer||farmer.status!=="Active"||!crop||!variety||!issuedDate||!Number.isFinite(quantityKg)||quantityKg<=0){
      return toast("Complete all required seed distribution fields");
    }
    const year=issuedDate.slice(0,4);
    const sequence=(db.seedDistributions||[]).filter(item=>typeof item.reference==="string"&&item.reference.startsWith(`SD-${year}-`)).length+1;
    const reference=`SD-${year}-${String(sequence).padStart(3,"0")}`;
    const distribution={id:"sd"+Date.now(),reference,farmerId:farmer.id,farmerName:farmer.name,crop,variety,quantityKg,issuedDate,plantingDate,followUps:[]};
    db.seedDistributions.unshift(distribution);
    activityText=`Seed ${reference} issued to ${farmer.name}`;
  }else if(type==="seedVisit"){
    const distribution=(db.seedDistributions||[]).find(item=>item.id===m("mSeedDistributionId"));
    const visitDate=m("mSeedVisitDate"),stage=m("mSeedStage"),notes=m("mSeedNotes");
    const germinationInput=m("mSeedGermination"),nextVisitDate=m("mSeedNextVisit");
    const germinationRate=germinationInput===""?null:Number(germinationInput);
    if(!distribution||!visitDate||!stage||!notes)return toast("Complete the required follow-up fields");
    if(germinationRate!==null&&(!Number.isFinite(germinationRate)||germinationRate<0||germinationRate>100)){
      return toast("Germination rate must be between 0 and 100 percent");
    }
    if(nextVisitDate&&nextVisitDate<visitDate)return toast("Next visit cannot be earlier than this visit");
    const visit={id:"sv"+Date.now(),visitDate,stage,germinationRate,notes,nextVisitDate};
    if(!Array.isArray(distribution.followUps))distribution.followUps=[];
    distribution.followUps.push(visit);
    activityText=`Seed follow-up recorded for ${distribution.reference}`;
  }
  saveDb();closeModal();addActivity(activityText|| (type==="delivery"?"New produce delivery recorded":`${type[0].toUpperCase()+type.slice(1)} transaction completed`));renderPage(currentPage);toast(type==="farmerProfile"?"Farmer information submitted to the administrator":type==="delivery"&&session.role==="farmer"?"Product delivery submitted to the administrator":type==="seed"?"Seed distribution recorded":type==="seedVisit"?"Follow-up visit recorded":"Transaction saved successfully");
}
function m(id){const el=document.getElementById(id);return el?el.value.trim():null;}

function bindActionButtons(root,page){
  root.querySelectorAll("[data-action]").forEach(el=>el.onclick=e=>{
    const a=el.dataset.action;
    if(a==="openModal")openModal(el.dataset.modal,el.dataset.id);
    if(a==="navigatePage"){
      renderPage(el.dataset.page);
      document.getElementById("sidebar").classList.remove("open");
    }
    if(a==="closeModal")closeModal();
    if(a==="submitModal")submitModal(el.dataset.type);
    if(a==="refreshAdminAccounts")loadAdminAccounts();
    if(a==="refreshOnlineRegistrations")loadOnlineRegistrations(el.dataset.farmersOnly==="true");
    if(a==="saveAdminAccount")saveAdminAccount(el.dataset.id,false);
    if(a==="toggleAdminAccount")saveAdminAccount(el.dataset.id,true);
    if(a==="deleteAdminFarmer")deleteAdminFarmer(el.dataset.id);
    if(a==="deleteFarmerProfile")deleteFarmerProfile(el.dataset.id);
    if(a==="approveFarmerSubmission")approveFarmerSubmission(el.dataset.id);
    if(a==="confirmDelivery")confirmDelivery(el.dataset.id);
    if(a==="approveSharedDelivery")approveSharedDelivery(el.dataset.id);
    if(a==="verifySharedDeliveryPayment")verifySharedDeliveryPayment(el.dataset.id);
    if(a==="rejectSharedDeliveryPayment")rejectSharedDeliveryPayment(el.dataset.id);
    if(a==="submitSharedDeliveryPayment")openModal("storagePayment",el.dataset.id);
    if(a==="markSharedProductSent")markSharedProductSent(el.dataset.id);
    if(a==="confirmSharedDelivery")confirmSharedDelivery(el.dataset.id);
    if(a==="approveOrder")approveOrder(el.dataset.id);
    if(a==="rejectOrder")rejectOrder(el.dataset.id);
    if(a==="receipt")showReceipt(el.dataset.id);
    if(a==="statement")showStatement(el.dataset.id);
    if(a==="batch")showBatch(el.dataset.id);
    if(a==="farmerHistory")showFarmer(el.dataset.id);
    if(a==="seedHistory")showSeedHistory(el.dataset.id);
    if(a==="exportCsv")exportCsv(el.dataset.report||page);
    if(a==="exportPdf")exportPdf(el.dataset.report||page);
  });
}
function bindPageActions(page){
  bindActionButtons(document,page);
  if(document.getElementById("farmerSearch")){
    document.getElementById("farmerSearch").oninput=filterFarmers;
  }
  if(document.getElementById("deliverySearch")){
    const filterDeliveries=()=>{
      const q=document.getElementById("deliverySearch").value.toLowerCase();
      const status=document.getElementById("deliveryStatus")?.value||"";
      document.querySelectorAll("#pageContent tbody tr").forEach(row=>{
        row.style.display=row.textContent.toLowerCase().includes(q)&&(!status||row.textContent.includes(status))?"":"none";
      });
    };
    document.getElementById("deliverySearch").oninput=filterDeliveries;
    if(document.getElementById("deliveryStatus"))document.getElementById("deliveryStatus").onchange=filterDeliveries;
  }
  if(page==="users"&&session.role==="admin")loadAdminAccounts();
  if(["dashboard","farmers"].includes(page)&&session.role==="admin")loadOnlineRegistrations(page==="farmers");
  const adminSearch=document.getElementById("adminAccountSearch");
  if(adminSearch)adminSearch.oninput=filterAdminAccounts;
  const adminRoleFilter=document.getElementById("adminAccountRole");
  if(adminRoleFilter)adminRoleFilter.onchange=filterAdminAccounts;
  bindAdminRoleControls();
}
function filterFarmers(){
  const q=document.getElementById("farmerSearch").value.toLowerCase();
  document.querySelectorAll("#pageContent tbody tr").forEach(row=>{
    row.style.display=row.textContent.toLowerCase().includes(q)?"":"none";
  });
}
function deleteFarmerProfile(id){
  if(session.role!=="admin")return toast("Only an administrator can delete farmer profiles");
  const farmer=db.farmers.find(item=>item.id===id);
  if(!farmer)return toast("Farmer profile no longer exists. Refresh and try again.");
  if(!window.confirm(`Delete the farmer profile for ${farmer.name} (${farmer.code})? Delivery, payment, seed, schedule, and batch history will be kept. The sign-in account will not be deleted.`))return;
  db.farmers=db.farmers.filter(item=>item.id!==id);
  db.farmerSubmissions=(db.farmerSubmissions||[]).filter(submission=>submission.farmerId!==id);
  saveDb();
  addActivity(`Deleted farmer profile ${farmer.code} (${farmer.name}); operational history retained`);
  renderPage("farmers");
  toast("Farmer profile deleted; operational history retained");
}
function approveFarmerSubmission(id){
  if(session.role!=="admin")return toast("Only an administrator can approve farmer profiles");
  const submission=(db.farmerSubmissions||[]).find(item=>item.id===id);
  if(!submission||submission.status!=="Submitted")return;
  let farmer=db.farmers.find(item=>item.id===submission.farmerId);
  if(farmer){
    Object.assign(farmer,{phone:submission.phone,district:submission.district,sector:submission.sector,cell:submission.cell,village:submission.village,centre:submission.centre||farmer.centre,crops:submission.crops,status:"Active"});
  }else{
    farmer={id:"f"+Date.now(),code:"F"+String(db.farmers.length+1).padStart(3,"0"),name:submission.name,phone:submission.phone,district:submission.district,sector:submission.sector,cell:submission.cell,village:submission.village,centre:submission.centre||db.centres[0]?.name||"Not assigned",crops:submission.crops,status:"Active"};
    db.farmers.push(farmer);
  }
  Object.assign(farmer,{name:submission.name,phone:submission.phone,district:submission.district,sector:submission.sector,cell:submission.cell,village:submission.village,centre:submission.centre||farmer.centre,crops:submission.crops,status:"Active"});
  submission.farmerId=farmer.id;
  db.deliveries.filter(delivery=>delivery.submittedByUserId===submission.userId||delivery.farmerId===`pending:${submission.id}`).forEach(delivery=>{
    delivery.farmerId=farmer.id;
    delivery.farmerCode=farmer.code;
    delivery.farmerName=farmer.name;
  });
  submission.status="Confirmed";
  db.notifications.unshift({id:"n"+Date.now(),title:"Farmer record confirmed",text:`${submission.name}'s information was approved`,time:"Just now",type:"info"});
  saveDb();addActivity(`Confirmed farmer record for ${submission.name}`);renderPage("farmers");toast("Farmer record approved");
}
function confirmDelivery(id){
  if(session.role!=="admin")return toast("Only an administrator can confirm product receipts");
  const delivery=db.deliveries.find(item=>item.id===id);
  if(!delivery||delivery.receiptConfirmed)return;
  delivery.receiptConfirmed=true;
  delivery.status="Awaiting inspection";
  db.notifications.unshift({id:"n"+Date.now(),title:"Product delivery received",text:`${delivery.receipt} was confirmed by ${session.name}`,time:"Just now",type:"info"});
  saveDb();addActivity(`Confirmed receipt of ${delivery.net} kg for ${delivery.farmerName}`);renderPage(currentPage);toast("Product delivery confirmed");
}
function approveOrder(id){
  const o=db.orders.find(x=>x.id===id);
  const matches=db.batches.filter(b=>b.crop===o.crop&&b.grade===o.grade);
  const available=matches.reduce((a,b)=>a+b.available-b.reserved,0);
  if(available<o.quantity)return toast(`Cannot approve: only ${available} kg available`);
  let remaining=o.quantity;
  matches.forRemaining=remaining;
  for(const b of matches){
    if(remaining<=0)break;
    const free=b.available-b.reserved;
    const take=Math.min(free,remaining);
    b.reserved=(b.reserved||0)+take;remaining-=take;
  }
  o.status="Approved";o.approvedBy=session.name;
  db.notifications.unshift({id:"n"+Date.now(),title:"Buyer order approved",text:`${o.number} reserved ${o.quantity} kg`,time:"Just now",type:"info"});
  saveDb();addActivity(`Approved buyer order ${o.number}`);renderPage("orders");toast("Order approved and stock reserved");
}
function rejectOrder(id){
  const o=db.orders.find(x=>x.id===id);o.status="Cancelled";
  saveDb();addActivity(`Rejected buyer order ${o.number}`);renderPage("orders");toast("Order rejected");
}
function showReceipt(id){
  const d=db.deliveries.find(x=>x.id===id);
  document.getElementById("modalRoot").innerHTML=`<div class="modal-backdrop"><div class="modal"><div class="modal-header"><h3>Digital delivery receipt</h3><button class="modal-close" data-action="closeModal">×</button></div><div class="modal-body"><div class="receipt"><div class="receipt-head"><div><strong>AgriCollect Cooperative</strong><br><small>Rwanda Agricultural Collection</small></div><div><strong>${d.receipt}</strong><br><small>${d.date}</small></div></div><div class="receipt-grid"><div><span>Farmer</span><strong>${d.farmerName} (${d.farmerCode})</strong></div><div><span>Crop</span><strong>${d.crop}</strong></div><div><span>Net weight</span><strong>${d.net} kg</strong></div><div><span>Accepted</span><strong>${d.accepted} kg</strong></div><div><span>Rejected</span><strong>${d.rejected} kg</strong></div><div><span>Grade</span><strong>${d.grade||"-"}</strong></div><div><span>Price</span><strong>${money(d.price)} / kg</strong></div><div><span>Amount due</span><strong>${money(d.amount)}</strong></div></div><p><strong>Paid:</strong> ${money(d.paid)} &nbsp; <strong>Outstanding:</strong> ${money(d.amount-d.paid)}</p></div></div><div class="modal-footer"><button class="secondary-btn" data-action="closeModal">Close</button><button class="primary-btn" onclick="window.print()">Print / PDF</button></div></div></div>`;
  bindPageActions(currentPage);
}
function showStatement(id){
  const d=db.deliveries.find(x=>x.id===id),payments=db.payments.filter(p=>p.deliveryId===id);
  document.getElementById("modalRoot").innerHTML=`<div class="modal-backdrop"><div class="modal"><div class="modal-header"><h3>Payment statement</h3><button class="modal-close" data-action="closeModal">×</button></div><div class="modal-body"><h4>${d.farmerName} — ${d.receipt}</h4><p>Amount due: <strong>${money(d.amount)}</strong></p><div class="table-wrap"><table><thead><tr><th>Date</th><th>Method</th><th>Reference</th><th>Amount</th></tr></thead><tbody>${payments.map(p=>`<tr><td>${p.date}</td><td>${p.method}</td><td>${p.reference}</td><td>${money(p.amount)}</td></tr>`).join("")}</tbody></table></div><p>Outstanding balance: <strong>${money(d.amount-d.paid)}</strong></p></div><div class="modal-footer"><button class="primary-btn" data-action="closeModal">Close</button></div></div></div>`;
  bindPageActions(currentPage);
}
function showBatch(id){
  const b=db.batches.find(x=>x.id===id),d=db.deliveries.find(x=>x.id===b.deliveryId);
  document.getElementById("modalRoot").innerHTML=`<div class="modal-backdrop"><div class="modal small"><div class="modal-header"><h3>Batch traceability</h3><button class="modal-close" data-action="closeModal">×</button></div><div class="modal-body"><div class="receipt-grid"><div><span>Batch</span><strong>${b.number}</strong></div><div><span>Farmer</span><strong>${b.farmer}</strong></div><div><span>Crop / grade</span><strong>${b.crop} / ${b.grade}</strong></div><div><span>Centre</span><strong>${b.centre}</strong></div><div><span>Collection date</span><strong>${b.date}</strong></div><div><span>Receipt</span><strong>${d?.receipt||"-"}</strong></div><div><span>Available</span><strong>${b.available} kg</strong></div><div><span>Previously shipped</span><strong>${b.dispatched||0} kg</strong></div></div></div><div class="modal-footer"><button class="primary-btn" data-action="closeModal">Close</button></div></div></div>`;
  bindPageActions(currentPage);
}
function showFarmer(id){
  const f=db.farmers.find(x=>x.id===id),ds=db.deliveries.filter(d=>d.farmerId===id);
  document.getElementById("modalRoot").innerHTML=`<div class="modal-backdrop"><div class="modal"><div class="modal-header"><h3>${escapeHtml(f.code)} — ${escapeHtml(f.name)}</h3><button class="modal-close" data-action="closeModal">×</button></div><div class="modal-body"><div class="receipt-grid">
    <div><span>Phone</span><strong>${escapeHtml(f.phone)}</strong></div>
    <div><span>District</span><strong>${escapeHtml(f.district)}</strong></div>
    <div><span>Sector</span><strong>${escapeHtml(f.sector)}</strong></div>
    <div><span>Cell</span><strong>${escapeHtml(f.cell||"Not recorded")}</strong></div>
    <div><span>Village</span><strong>${escapeHtml(f.village)}</strong></div>
    <div><span>Collection centre</span><strong>${escapeHtml(f.centre)}</strong></div>
    <div><span>Crops</span><strong>${escapeHtml(f.crops)}</strong></div>
  </div><h4>Delivery history</h4><div class="table-wrap">${deliveryTable(ds)}</div></div><div class="modal-footer"><button class="primary-btn" data-action="closeModal">Close</button></div></div></div>`;
  bindPageActions(currentPage);
}
function showSeedHistory(id){
  const distribution=(db.seedDistributions||[]).find(item=>item.id===id);
  if(!distribution)return toast("Seed distribution not found");
  const visits=Array.isArray(distribution.followUps)?distribution.followUps.slice().sort((a,b)=>a.visitDate.localeCompare(b.visitDate)):[];
  const rows=visits.length?visits.map(visit=>`<tr><td>${escapeHtml(visit.visitDate)}</td>
    <td><span class="status ${statusClass(visit.stage)}">${escapeHtml(visit.stage)}</span></td>
    <td>${visit.germinationRate===null?"Not recorded":escapeHtml(visit.germinationRate+"%")}</td>
    <td>${escapeHtml(visit.notes)}</td><td>${escapeHtml(visit.nextVisitDate||"Not scheduled")}</td></tr>`).join("")
    :`<tr><td colspan="5">No follow-up visits recorded yet.</td></tr>`;
  document.getElementById("modalRoot").innerHTML=`<div class="modal-backdrop"><div class="modal"><div class="modal-header"><h3>${escapeHtml(distribution.reference)} — Follow-up history</h3><button class="modal-close" data-action="closeModal">×</button></div>
    <div class="modal-body"><p>${escapeHtml(distribution.farmerName)} · ${escapeHtml(distribution.crop)} (${escapeHtml(distribution.variety)}) · ${Number(distribution.quantityKg).toLocaleString()} kg</p>
      <div class="table-wrap"><table><thead><tr><th>Visit date</th><th>Growth stage</th><th>Germination</th><th>Observations</th><th>Next visit</th></tr></thead><tbody>${rows}</tbody></table></div></div>
    <div class="modal-footer"><button class="primary-btn" data-action="closeModal">Close</button></div></div></div>`;
  bindPageActions(currentPage);
}
function renderNotifications(){
  const notifications=recentNotifications(100);
  document.getElementById("modalRoot").innerHTML=`<div class="modal-backdrop"><div class="modal small"><div class="modal-header"><h3>Notifications</h3><button class="modal-close" data-action="closeModal">×</button></div><div class="modal-body"><div class="alert-list">${notifications.length?notifications.map(item=>`<div class="alert-item"><div class="alert-icon">&#9888;</div><div><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.text)}</p></div><time>${escapeHtml(item.time||"")}</time></div>`).join(""):'<div class="empty-state">You’re all caught up.</div>'}</div></div></div></div>`;
  bindPageActions(currentPage);
}
function exportCsv(report){
  let rows=[["Report","Value"]];
  if(report==="deliveries")rows=[["Receipt","Farmer","Crop","Net kg","Accepted kg","Rejected kg","Amount due","Paid","Status"],...db.deliveries.map(d=>[d.receipt,d.farmerName,d.crop,d.net,d.accepted,d.rejected,d.amount,d.paid,d.status])];
  else rows=[["Metric","Value"],["Farmers",db.farmers.length],["Accepted kg",db.deliveries.reduce((a,d)=>a+d.accepted,0)],["Available stock",db.batches.reduce((a,b)=>a+b.available,0)],["Outstanding",db.deliveries.reduce((a,d)=>a+d.amount-d.paid,0)]];
  const csv=rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
  const blob=new Blob([csv],{type:"text/csv"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=`agricollect-${report}-${new Date().toISOString().slice(0,10)}.csv`;a.click();URL.revokeObjectURL(url);toast("CSV report exported");
}
function exportPdf(){window.print();toast("Use Save as PDF in the print dialog");}
function globalSearch(){
  const q=document.getElementById("globalSearch").value.trim().toLowerCase();
  if(!q)return;
  if(db.farmers.some(f=>f.name.toLowerCase().includes(q)||f.code.toLowerCase().includes(q))){
    const f=db.farmers.find(x=>x.name.toLowerCase().includes(q)||x.code.toLowerCase().includes(q));showFarmer(f.id);
  }else if(db.deliveries.some(d=>d.receipt.toLowerCase().includes(q))){
    const d=db.deliveries.find(x=>x.receipt.toLowerCase().includes(q));showReceipt(d.id);
  }else{
    const canSearchSeeds=["admin","manager","officer","storekeeper","farmer"].includes(session.role);
    if(canSearchSeeds){
      const seedRecords=(db.seedDistributions||[]).filter(distribution=>
        session.role!=="farmer"||distribution.farmerId===session.farmerId
      );
      const distribution=seedRecords.find(item=>
        [item.reference,item.farmerName,item.crop,item.variety].some(value=>String(value||"").toLowerCase().includes(q))
      );
      if(distribution){
        renderPage(session.role==="farmer"?"myseeds":"seedfollowup");
        showSeedHistory(distribution.id);
        return;
      }
    }
    if(session.role!=="farmer"&&db.orders.some(o=>o.number.toLowerCase().includes(q))){
      renderPage("orders");toast("Order found in the buyer orders list");
    }
  }
}

init();

