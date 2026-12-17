(()=>{
  const forms=window.HEMPIRES_FORM_URLS||{};
  let pending=false;
  document.querySelectorAll("[data-form-link]").forEach(link=>{
    const url=String(forms[link.dataset.formLink]||"").trim();
    if(/^https:\/\/(docs\.google\.com\/forms\/|forms\.gle\/)/i.test(url)){
      link.href=url;link.target="_blank";link.rel="noopener noreferrer";link.removeAttribute("aria-disabled");
    }else{
      pending=true;link.removeAttribute("href");link.setAttribute("aria-disabled","true");link.classList.add("form-link-pending");
      link.addEventListener("click",e=>e.preventDefault());
    }
  });
  if(pending){
    document.querySelectorAll(".share-options").forEach(menu=>{const note=document.createElement("small");note.className="form-links-pending";note.textContent="Google Forms links will be added when ready.";menu.appendChild(note);});
    document.querySelectorAll(".share-story-link").forEach(link=>{const note=document.createElement("small");note.className="form-links-pending story-form-pending";note.textContent="Google Form link will be added when ready.";link.insertAdjacentElement("afterend",note);});
  }
})();
