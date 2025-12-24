
    const hero = document.querySelector('#hero .hero-content');
    hero.addEventListener('mousemove', e => {
      const { width, height } = hero.getBoundingClientRect();
      const x = e.clientX - hero.offsetLeft - width/2;
      const y = e.clientY - hero.offsetTop - height/2;
      hero.style.transform = `perspective(1000px) rotateY(${x/25}deg) rotateX(${-y/25}deg)`;
    });
    hero.addEventListener('mouseleave', () => {
      hero.style.transform = `perspective(1000px) rotateY(0deg) rotateX(0deg)`;
    });