/**
 * Inline script for <head>. Lite only on really weak devices or reduced motion; the footer
 * toggle (localStorage `lw-motion`: on/off) overrides it. `?lite=1` forces lite for testing.
 */
export const bootScript = `(function(){try{var d=document.documentElement,n=navigator,m=null;try{m=localStorage.getItem("lw-motion")}catch(e){}if(m==="on")d.setAttribute("data-motion","on");if(/[?&]lite=1/.test(location.search)||m==="off"||(m!=="on"&&((n.deviceMemory&&n.deviceMemory<=1)||(n.hardwareConcurrency&&n.hardwareConcurrency<=2)||(n.connection&&n.connection.saveData)||matchMedia("(prefers-reduced-motion: reduce)").matches)))d.setAttribute("data-lite","");var h=function(){d.toggleAttribute("data-hidden",document.hidden)};document.addEventListener("visibilitychange",h);h()}catch(e){}})()`
