import{r as c,j as e,x as u}from"./app-BxrA8wiw.js";import{q as f}from"./transition-8C8nCoUk.js";import{u as v}from"./useTranslation-BcMiUGn3.js";const p=c.createContext(),t=({children:a})=>{const[o,n]=c.useState(!1),r=()=>{n(h=>!h)};return e.jsx(p.Provider,{value:{open:o,setOpen:n,toggleOpen:r},children:e.jsx("div",{className:"relative",children:a})})},y=({children:a})=>{const{open:o,setOpen:n,toggleOpen:r}=c.useContext(p);return e.jsxs(e.Fragment,{children:[e.jsx("div",{onClick:r,children:a}),o&&e.jsx("div",{className:"fixed inset-0 z-40",onClick:()=>n(!1)})]})},w=({align:a="right",width:o="48",contentClasses:n="py-1 bg-white dark:bg-gray-700",children:r})=>{const{open:h,setOpen:g}=c.useContext(p);let d="origin-top";a==="left"?d="ltr:origin-top-left rtl:origin-top-right start-0":a==="right"&&(d="ltr:origin-top-right rtl:origin-top-left end-0");let x="";return o==="48"&&(x="w-48"),e.jsx(e.Fragment,{children:e.jsx(f,{as:c.Fragment,show:h,enter:"transition ease-out duration-200",enterFrom:"opacity-0 scale-95",enterTo:"opacity-100 scale-100",leave:"transition ease-in duration-75",leaveFrom:"opacity-100 scale-100",leaveTo:"opacity-0 scale-95",children:e.jsx("div",{className:`absolute z-50 mt-2 rounded-md shadow-lg ${d} ${x}`,onClick:()=>g(!1),children:e.jsx("div",{className:"rounded-md ring-1 ring-black ring-opacity-5 "+n,children:r})})})})},j=({className:a="",children:o,...n})=>e.jsx(u,{...n,className:"block w-full px-4 py-2 text-start text-sm leading-5 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none focus:bg-gray-100 dark:focus:bg-gray-800 transition duration-150 ease-in-out "+a,children:o});t.Trigger=y;t.Content=w;t.Link=j;function s({active:a=!1,className:o="",children:n,...r}){return e.jsx(u,{...r,className:"inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium leading-5 transition duration-150 ease-in-out focus:outline-none "+(a?"border-blue-400 dark:border-blue-600 text-gray-900 dark:text-gray-100 focus:border-blue-700 ":"border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-700 focus:text-gray-700 dark:focus:text-gray-300 focus:border-gray-300 dark:focus:border-gray-700 ")+o,children:n})}function i({active:a=!1,className:o="",children:n,...r}){return e.jsx(u,{...r,className:`w-full flex items-start ps-3 pe-4 py-2 border-l-4 ${a?"border-blue-400 dark:border-blue-600 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/50 focus:text-blue-800 dark:focus:text-blue-200 focus:bg-blue-100 dark:focus:bg-blue-900 focus:border-blue-700 dark:focus:border-blue-300":"border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-600 focus:text-gray-800 dark:focus:text-gray-200 focus:bg-gray-50 dark:focus:bg-gray-700 focus:border-gray-300 dark:focus:border-gray-600"} text-base font-medium focus:outline-none transition duration-150 ease-in-out ${o}`,children:n})}function C({user:a,header:o,children:n}){const{t:r,lang:h,changeLanguage:g}=v(),[d,x]=c.useState(!1),b=typeof window<"u"&&new URLSearchParams(window.location.search).get("tab")||"students",l=(a==null?void 0:a.role)==="directeur";return e.jsxs("div",{className:"min-h-screen bg-gray-50 dark:bg-gray-900 font-sans",children:[e.jsx("style",{dangerouslySetInnerHTML:{__html:`
                /* Fond orange clair doux et premium ou bordeaux très clair beige chic */
                body, .bg-gray-50, .dark\\:bg-gray-900, .bg-gray-900 {
                    background-color: ${l?"#faf2f3":"#fdf6ec"} !important;
                    background-image: ${l?"none":"radial-gradient(at 0% 0%, #fff7ed 0px, transparent 50%), radial-gradient(at 50% 0%, #ffedd5 0px, transparent 50%), radial-gradient(at 100% 0%, #fef3c7 0px, transparent 50%)"} !important;
                    background-attachment: fixed !important;
                }

                /* Style des cartes et conteneurs (visibilité accrue sur fond blanc pour l'admin) */
                .bg-white, .dark\\:bg-gray-800 {
                    background-color: ${l?"#ffffff":"rgba(255, 255, 255, 0.85)"} !important;
                    backdrop-filter: ${l?"none":"blur(12px)"} !important;
                    -webkit-backdrop-filter: ${l?"none":"blur(12px)"} !important;
                    border: 1px solid ${l?"rgba(128, 0, 32, 0.1)":"rgba(253, 186, 116, 0.4)"} !important;
                    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.04), 0 4px 6px -2px rgba(0, 0, 0, 0.02) !important;
                }

                /* Bordures douces */
                .border-gray-200, .dark\\:border-gray-700, .border-gray-300, .dark\\:border-gray-600 {
                    border-color: ${l?"rgba(128, 0, 32, 0.1)":"rgba(253, 186, 116, 0.3)"} !important;
                }

                /* Couleurs des textes */
                .text-gray-900, .dark\\:text-gray-100, .text-gray-800, .dark\\:text-gray-200 {
                    color: #431407 !important;
                }

                .text-gray-600, .dark\\:text-gray-300, .text-gray-500, .dark\\:text-gray-400 {
                    color: #78350f !important;
                }

                .text-gray-700 {
                    color: #612c06 !important;
                }

                /* Inputs, Selects, Textareas */
                input, select, textarea {
                    background-color: rgba(255, 255, 255, 0.9) !important;
                    color: #431407 !important;
                    border-color: rgba(253, 186, 116, 0.6) !important;
                }

                input:focus, select:focus, textarea:focus {
                    border-color: #f97316 !important;
                    --tw-ring-color: rgba(249, 115, 22, 0.2) !important;
                    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.25) !important;
                }

                /* Titres & Headers */
                .bg-white\\/60, .dark\\:bg-gray-800\\/60 {
                    background-color: rgba(255, 255, 255, 0.75) !important;
                    border-bottom: 1px solid rgba(253, 186, 116, 0.3) !important;
                }

                /* Lignes de tableau */
                tr:hover {
                    background-color: rgba(255, 237, 213, 0.4) !important;
                }
                .bg-gray-100, .bg-gray-50, .dark\\:bg-gray-700 {
                    background-color: rgba(254, 243, 199, 0.4) !important;
                }
                .border-b {
                    border-color: rgba(253, 186, 116, 0.15) !important;
                }

                /* Liens d'en-tête : visibilité par défaut (blanc/gris clair) et survol (fond blanc, texte bordeaux) */
                nav a, nav button {
                    color: rgba(255, 255, 255, 0.85) !important;
                    transition: all 0.2s ease-in-out !important;
                }
                
                nav a svg, nav button svg {
                    color: rgba(255, 255, 255, 0.85) !important;
                    transition: all 0.2s ease-in-out !important;
                }

                nav a:hover,
                nav button:hover,
                nav .hidden.sm\\:flex a:hover,
                nav .hidden.sm\\:flex button:hover,
                nav .sm\\:ms-6 button:hover,
                nav .pt-2.pb-3 a:hover,
                nav .pt-2.pb-3 button:hover,
                nav .space-y-1 a:hover,
                nav .space-y-1 button:hover {
                    background-color: #ffffff !important;
                    color: #800020 !important;
                    border-radius: 9999px !important;
                    border-color: transparent !important;
                    padding-left: 0.75rem !important;
                    padding-right: 0.75rem !important;
                }

                nav a:hover svg,
                nav button:hover svg,
                nav .hidden.sm\\:flex a:hover svg,
                nav .hidden.sm\\:flex button:hover svg,
                nav .sm\\:ms-6 button:hover svg {
                    color: #800020 !important;
                }

                /* Liens actifs dans le menu */
                nav a[class*="text-gray-900"],
                nav a[class*="dark:text-gray-100"],
                nav a.border-blue-400,
                nav a.dark\\:border-blue-600 {
                    color: #ffffff !important;
                    background-color: rgba(255, 255, 255, 0.15) !important;
                    border-color: #ffffff !important;
                    border-radius: 9999px !important;
                    font-weight: 800 !important;
                    padding-left: 0.75rem !important;
                    padding-right: 0.75rem !important;
                }
            `}}),e.jsxs("nav",{className:"bg-gradient-to-r from-bordeaux-900 via-bordeaux-800 to-bordeaux-700 shadow-lg border-b border-bordeaux-950",children:[e.jsx("div",{className:"max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",children:e.jsxs("div",{className:"flex justify-between h-16",children:[e.jsxs("div",{className:"flex",children:[e.jsx("div",{className:"shrink-0 flex items-center",children:e.jsx(u,{href:"/",children:e.jsxs("span",{className:"text-2xl font-black text-white tracking-wider flex items-center gap-2",children:[e.jsx("span",{className:"bg-white text-bordeaux-900 rounded-full w-8 h-8 flex items-center justify-center shadow-inner",children:"GE"}),"GestionEcole"]})})}),e.jsxs("div",{className:"hidden space-x-2 sm:-my-px sm:ms-10 sm:flex",children:[a.role==="directeur"&&e.jsx(s,{href:route("dashboard"),active:route().current("dashboard"),className:"text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white",children:r("Tableau de Bord")}),a.role==="directeur"&&e.jsxs(e.Fragment,{children:[e.jsx("div",{className:"hidden sm:flex sm:items-center px-1 pt-1",children:e.jsxs(t,{children:[e.jsx(t.Trigger,{children:e.jsxs("button",{className:"inline-flex items-center px-3 py-2 text-sm font-medium leading-4 text-gray-100 transition duration-150 ease-in-out bg-white/10 border border-transparent rounded-full hover:bg-white/20 focus:outline-none backdrop-blur-sm",children:[r("Administration"),e.jsx("svg",{className:"ms-2 -me-0.5 h-4 w-4",xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 20 20",fill:"currentColor",children:e.jsx("path",{fillRule:"evenodd",d:"M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z",clipRule:"evenodd"})})]})}),e.jsxs(t.Content,{contentClasses:"py-1 bg-white dark:bg-gray-800 shadow-xl rounded-xl ring-1 ring-black ring-opacity-5",children:[e.jsx(t.Link,{href:route("admin.sections.index"),children:r("Sections & Niveaux")}),e.jsx(t.Link,{href:route("admin.school-classes.index"),children:r("Classes")}),e.jsx(t.Link,{href:route("admin.teachers.index"),children:r("Enseignants")}),e.jsx(t.Link,{href:route("admin.students.index"),children:r("Élèves")}),e.jsx(t.Link,{href:route("admin.subjects.index"),children:r("Matières")}),e.jsx(t.Link,{href:route("admin.timetables.index"),children:r("Emploi du Temps")})]})]})}),e.jsx("div",{className:"hidden sm:flex sm:items-center px-1 pt-1",children:e.jsxs(t,{children:[e.jsx(t.Trigger,{children:e.jsxs("button",{className:"inline-flex items-center px-3 py-2 text-sm font-medium leading-4 text-gray-100 transition duration-150 ease-in-out bg-white/10 border border-transparent rounded-full hover:bg-white/20 focus:outline-none backdrop-blur-sm",children:[r("Pédagogie"),e.jsx("svg",{className:"ms-2 -me-0.5 h-4 w-4",xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 20 20",fill:"currentColor",children:e.jsx("path",{fillRule:"evenodd",d:"M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z",clipRule:"evenodd"})})]})}),e.jsxs(t.Content,{contentClasses:"py-1 bg-white dark:bg-gray-800 shadow-xl rounded-xl ring-1 ring-black ring-opacity-5",children:[e.jsx(t.Link,{href:route("pedagogy.grades.index"),children:r("Saisie des Notes")}),e.jsx(t.Link,{href:route("pedagogy.attendances.index"),children:r("Appel / Présences")}),e.jsx(t.Link,{href:route("pedagogy.disciplines.index"),children:r("Discipline")}),e.jsx(t.Link,{href:route("pedagogy.teacher-attendance.index"),children:r("Assiduité Enseignants")}),e.jsx(t.Link,{href:route("pedagogy.report-cards.index"),children:r("Bulletins PDF")})]})]})}),e.jsx("div",{className:"hidden sm:flex sm:items-center px-1 pt-1",children:e.jsxs(t,{children:[e.jsx(t.Trigger,{children:e.jsxs("button",{className:"inline-flex items-center px-3 py-2 text-sm font-medium leading-4 text-gray-100 transition duration-150 ease-in-out bg-white/10 border border-transparent rounded-full hover:bg-white/20 focus:outline-none backdrop-blur-sm",children:[r("Ressources"),e.jsx("svg",{className:"ms-2 -me-0.5 h-4 w-4",xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 20 20",fill:"currentColor",children:e.jsx("path",{fillRule:"evenodd",d:"M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z",clipRule:"evenodd"})})]})}),e.jsxs(t.Content,{contentClasses:"py-1 bg-white dark:bg-gray-800 shadow-xl rounded-xl ring-1 ring-black ring-opacity-5",children:[e.jsx(t.Link,{href:route("pedagogy.resources.index"),children:r("Bibliothèque")}),e.jsx(t.Link,{href:route("pedagogy.exam-subjects.index"),children:r("Anciens Sujets")})]})]})}),e.jsx("div",{className:"hidden sm:flex sm:items-center px-1 pt-1",children:e.jsxs(t,{children:[e.jsx(t.Trigger,{children:e.jsxs("button",{className:"inline-flex items-center px-3 py-2 text-sm font-medium leading-4 text-gray-100 transition duration-150 ease-in-out bg-white/10 border border-transparent rounded-full hover:bg-white/20 focus:outline-none backdrop-blur-sm",children:[r("Finances"),e.jsx("svg",{className:"ms-2 -me-0.5 h-4 w-4",xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 20 20",fill:"currentColor",children:e.jsx("path",{fillRule:"evenodd",d:"M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z",clipRule:"evenodd"})})]})}),e.jsxs(t.Content,{contentClasses:"py-1 bg-white dark:bg-gray-800 shadow-xl rounded-xl ring-1 ring-black ring-opacity-5",children:[e.jsx(t.Link,{href:route("financial.fees.index"),children:r("Tarifs Scolarité")}),e.jsx(t.Link,{href:route("financial.payments.index"),children:r("Caisse / Journal")}),e.jsx(t.Link,{href:route("financial.debtors.index"),children:r("Suivi des Impayés")})]})]})}),e.jsx(s,{href:route("communication.index"),active:route().current("communication.*"),className:"text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white",children:r("Annonces")})]}),a.role==="enseignant"&&e.jsxs(e.Fragment,{children:[e.jsx(s,{href:route("pedagogy.teacher.classes"),active:route().current("pedagogy.teacher.classes")&&b==="students",className:"text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white",children:r("Mes Classes")}),e.jsx(s,{href:route("pedagogy.teacher.classes",{tab:"grades"}),active:route().current("pedagogy.teacher.classes")&&b==="grades",className:"text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white",children:r("Mes Notes")}),e.jsx(s,{href:route("pedagogy.teacher.classes",{tab:"attendance"}),active:route().current("pedagogy.teacher.classes")&&b==="attendance",className:"text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white",children:r("Faire l'Appel")}),e.jsx(s,{href:route("pedagogy.resources.index"),active:route().current("pedagogy.resources.*"),className:"text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white",children:r("Bibliothèque")}),e.jsx(s,{href:route("pedagogy.exam-subjects.index"),active:route().current("pedagogy.exam-subjects.*"),className:"text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white",children:r("Anciens Sujets")}),e.jsx(s,{href:route("pedagogy.timetable.mine"),active:route().current("pedagogy.timetable.mine"),className:"text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white",children:r("Emploi du Temps")})]}),a.role==="parent"&&e.jsxs(e.Fragment,{children:[e.jsx(s,{href:route("portal.dashboard"),active:route().current("portal.dashboard"),className:"text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white",children:r("Ma Famille")}),e.jsxs(s,{href:route("communication.inbox"),active:route().current("communication.inbox"),className:"text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white",children:[r("Message")," (",a.unread_messages_count||0,")"]})]}),a.role==="gestionnaire_cantine"&&e.jsx(s,{href:route("canteen.dashboard"),active:route().current("canteen.dashboard"),className:"text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white",children:r("Cantine Dashboard")}),a.role==="gestionnaire_pharmacie"&&e.jsx(s,{href:route("pharmacy.dashboard"),active:route().current("pharmacy.dashboard"),className:"text-gray-100 hover:text-white border-transparent hover:border-white focus:text-white focus:border-white",children:r("Pharmacie Dashboard")})]})]}),e.jsxs("div",{className:"hidden sm:flex sm:items-center sm:ms-6 gap-3",children:[e.jsxs("select",{value:h,onChange:m=>g(m.target.value),className:"bg-white/10 text-white border border-white/20 text-xs font-bold rounded-full py-1 px-3 focus:outline-none cursor-pointer backdrop-blur-sm",style:{color:"white"},children:[e.jsx("option",{value:"fr",style:{color:"black"},children:"🇫🇷 FR"}),e.jsx("option",{value:"en",style:{color:"black"},children:"🇺🇸 EN"})]}),e.jsx("div",{className:"ms-3 relative",children:e.jsxs(t,{children:[e.jsx(t.Trigger,{children:e.jsx("span",{className:"inline-flex rounded-md",children:e.jsxs("button",{type:"button",className:"inline-flex items-center px-4 py-2 border border-white/20 text-sm leading-4 font-bold rounded-full text-white bg-white/10 hover:bg-white/20 focus:outline-none transition ease-in-out duration-150 backdrop-blur-sm",children:[a.name,e.jsx("svg",{className:"ms-2 -me-0.5 h-4 w-4",xmlns:"http://www.w3.org/2000/svg",viewBox:"0 0 20 20",fill:"currentColor",children:e.jsx("path",{fillRule:"evenodd",d:"M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z",clipRule:"evenodd"})})]})})}),e.jsxs(t.Content,{contentClasses:"py-1 bg-white dark:bg-gray-800 shadow-xl rounded-xl ring-1 ring-black ring-opacity-5",children:[e.jsx(t.Link,{href:route("profile.edit"),children:"Mon Profil"}),e.jsx(t.Link,{href:route("logout"),method:"post",as:"button",children:"Se Déconnecter"})]})]})})]}),e.jsx("div",{className:"-me-2 flex items-center sm:hidden",children:e.jsx("button",{onClick:()=>x(m=>!m),className:"inline-flex items-center justify-center p-2 rounded-md text-gray-200 hover:text-white hover:bg-white/20 focus:outline-none focus:bg-white/20 focus:text-white transition duration-150 ease-in-out",children:e.jsxs("svg",{className:"h-6 w-6",stroke:"currentColor",fill:"none",viewBox:"0 0 24 24",children:[e.jsx("path",{className:d?"hidden":"inline-flex",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"2",d:"M4 6h16M4 12h16M4 18h16"}),e.jsx("path",{className:d?"inline-flex":"hidden",strokeLinecap:"round",strokeLinejoin:"round",strokeWidth:"2",d:"M6 18L18 6M6 6l12 12"})]})})})]})}),e.jsxs("div",{className:(d?"block":"hidden")+" sm:hidden bg-bordeaux-800 shadow-inner",children:[e.jsxs("div",{className:"pt-2 pb-3 space-y-1",children:[a.role==="directeur"&&e.jsx(i,{href:route("dashboard"),active:route().current("dashboard"),className:"text-gray-200",children:"Dashboard"}),a.role==="enseignant"&&e.jsxs(e.Fragment,{children:[e.jsx(i,{href:route("pedagogy.teacher.classes"),active:route().current("pedagogy.teacher.classes"),className:"text-gray-200",children:"Mes Classes"}),e.jsx(i,{href:route("pedagogy.resources.index"),active:route().current("pedagogy.resources.*"),className:"text-gray-200",children:"Bibliothèque"}),e.jsx(i,{href:route("pedagogy.exam-subjects.index"),active:route().current("pedagogy.exam-subjects.*"),className:"text-gray-200",children:"Anciens Sujets"})]}),a.role==="parent"&&e.jsxs(e.Fragment,{children:[e.jsx(i,{href:route("portal.dashboard"),active:route().current("portal.dashboard"),className:"text-gray-200",children:"Ma Famille"}),e.jsx(i,{href:route("communication.inbox"),active:route().current("communication.inbox"),className:"text-gray-200",children:"Message"})]}),a.role==="gestionnaire_cantine"&&e.jsx(i,{href:route("canteen.dashboard"),active:route().current("canteen.dashboard"),className:"text-gray-200",children:"🍽️ Cantine Dashboard"}),a.role==="gestionnaire_pharmacie"&&e.jsx(i,{href:route("pharmacy.dashboard"),active:route().current("pharmacy.dashboard"),className:"text-gray-200",children:"💊 Pharmacie Dashboard"})]}),e.jsxs("div",{className:"pt-4 pb-1 border-t border-bordeaux-700",children:[e.jsxs("div",{className:"px-4",children:[e.jsx("div",{className:"font-medium text-base text-white",children:a.name}),e.jsx("div",{className:"font-medium text-sm text-bordeaux-200",children:a.email})]}),e.jsxs("div",{className:"mt-3 space-y-1",children:[e.jsx(i,{href:route("profile.edit"),className:"text-gray-200",children:"Profil"}),e.jsx(i,{method:"post",href:route("logout"),as:"button",className:"text-gray-200",children:"Se Déconnecter"})]})]})]})]}),o&&e.jsx("header",{className:"bg-white/60 dark:bg-gray-800/60 backdrop-blur-md shadow-sm border-b border-gray-200 dark:border-gray-700 relative z-10",children:e.jsx("div",{className:"max-w-7xl mx-auto py-4 px-4 sm:px-6 lg:px-8 text-bordeaux-900 dark:text-bordeaux-200 font-black tracking-wide",children:o})}),e.jsx("main",{className:"relative z-0",children:n})]})}export{C as A};
