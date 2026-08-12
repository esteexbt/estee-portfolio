// ---- Custom cursor ----
  const cursor = document.getElementById('cursor');
  let mx=0,my=0,cx=0,cy=0;
  const isCoarse = window.matchMedia('(pointer: coarse)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if(!isCoarse && !reduceMotion){
    document.addEventListener('mousemove', e=>{ mx=e.clientX; my=e.clientY; });
    function loop(){
      cx += (mx-cx)*0.2;
      cy += (my-cy)*0.2;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%,-50%)`;
      requestAnimationFrame(loop);
    }
    loop();
    document.querySelectorAll('a, .project, button').forEach(el=>{
      el.addEventListener('mouseenter', ()=>cursor.classList.add('active'));
      el.addEventListener('mouseleave', ()=>cursor.classList.remove('active'));
    });
  } else if(cursor){
    cursor.style.display='none';
  }

  // ---- Reveal on scroll ----
  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('in-view');
        io.unobserve(entry.target);
      }
    });
  }, {threshold:0.15});
  revealEls.forEach(el=>io.observe(el));
