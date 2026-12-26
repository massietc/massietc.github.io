/* Accessible modal navigation and skip links; no tracking or network calls. */
(() => {
  'use strict';
  const menu=document.getElementById('mobileMenu'),open=document.querySelector('.menu-btn'),close=menu?.querySelector('.close-btn');
  if(!menu||!open||!close)return;
  let previousOverflow='', priorInert=[], active=false;
  const focusable=()=>Array.from(menu.querySelectorAll('a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(el=>el.getClientRects().length);
  function openMenu(){
    if(active)return;active=true;previousOverflow=document.body.style.overflow;
    menu.hidden=false;menu.classList.add('active');open.setAttribute('aria-expanded','true');
    priorInert=Array.from(document.body.children).filter(el=>el!==menu&&!['SCRIPT','STYLE','LINK'].includes(el.tagName)).map(el=>[el,el.inert]);
    priorInert.forEach(([el])=>el.inert=true);
    document.body.style.overflow='hidden';close.focus({preventScroll:true});
  }
  function closeMenu(restore=true){
    if(!active)return;active=false;menu.classList.remove('active');menu.hidden=true;
    open.setAttribute('aria-expanded','false');priorInert.forEach(([el,was])=>el.inert=was);priorInert=[];
    document.body.style.overflow=previousOverflow;
    const fallback=document.querySelector('.desktop-links [aria-current=page],.desktop-links a');
    if(restore)(open.getClientRects().length?open:fallback)?.focus({preventScroll:true});
  }
  open.addEventListener('click',openMenu);close.addEventListener('click',()=>closeMenu());
  menu.addEventListener('click',e=>{if(e.target===menu)closeMenu();else if(e.target.closest('a[href]'))closeMenu(false);});
  document.addEventListener('keydown',e=>{
    if(!active)return;
    if(e.key==='Escape'){e.preventDefault();closeMenu();return;}
    if(e.key==='Tab'){const elements=focusable(),first=elements[0],last=elements.at(-1);if(!first)return;
      if(e.shiftKey&&(document.activeElement===first||!menu.contains(document.activeElement))){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&(document.activeElement===last||!menu.contains(document.activeElement))){e.preventDefault();first.focus();}
    }
  });
  window.addEventListener('resize',()=>{if(active&&!open.getClientRects().length)closeMenu();});
  document.querySelectorAll('.aureon-skip,.legal-skip').forEach(link=>link.addEventListener('click',()=>{const main=document.getElementById('main');if(main)main.focus({preventScroll:true});}));
})();
