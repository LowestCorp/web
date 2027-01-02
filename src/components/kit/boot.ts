/**
 * Inline script for <head>. Motion is always on: data-lite (weak hardware, data saver) only makes
 * the same motion cheaper to draw. `?lite=1` forces it for testing. The DOM patch keeps React
 * alive when a browser translator has moved its text nodes.
 */
export const bootScript = `(function(){try{var d=document.documentElement,n=navigator;if((n.deviceMemory&&n.deviceMemory<=2)||(n.hardwareConcurrency&&n.hardwareConcurrency<=2)||(n.connection&&n.connection.saveData)||/[?&]lite=1/.test(location.search))d.setAttribute("data-lite","");var h=function(){d.toggleAttribute("data-hidden",document.hidden)};document.addEventListener("visibilitychange",h);h();var P=Node.prototype,r=P.removeChild,i=P.insertBefore;P.removeChild=function(c){return c.parentNode!==this?c:r.call(this,c)};P.insertBefore=function(x,ref){return i.call(this,x,ref&&ref.parentNode!==this?null:ref)}}catch(e){}})()`
