// Bravissh Jewels - Advanced Scroll Animations

// Initialize scroll animations on page load
document.addEventListener('DOMContentLoaded', function() {
  initScrollAnimations();
  initScrollProgress();
  addHoverGlowEffect();
});

// Main scroll animation initialization
function initScrollAnimations() {
  // Create Intersection Observer for scroll animations
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };

  const scrollObserver = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Add visible class to trigger animation
        entry.target.classList.add('visible');
        
        // Stop observing after animation is triggered to prevent re-triggering
        scrollObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  // Select all elements that should animate on scroll
  const animatedElements = document.querySelectorAll(
    '.scroll-animate, ' +
    '.scroll-animate-left, ' +
    '.scroll-animate-right, ' +
    '.scroll-animate-scale, ' +
    '.scroll-animate-rotate, ' +
    '.scroll-animate-bounce, ' +
    '.text-animate'
  );

  animatedElements.forEach(element => {
    scrollObserver.observe(element);
  });

  // Separate observer for collection, product, and gallery cards
  // These already have their own animations in script.js, so we just enhance them
  const cardObserver = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        cardObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  const cardElements = document.querySelectorAll('.collection-card, .product-card, .gallery-item');
  cardElements.forEach(element => {
    cardObserver.observe(element);
  });
}

// Scroll progress indicator
function initScrollProgress() {
  const progressBar = document.createElement('div');
  progressBar.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    height: 3px;
    background: linear-gradient(90deg, #d4af37, #b8941f);
    z-index: 9999;
    transition: width 0.1s ease;
    width: 0%;
  `;
  document.body.appendChild(progressBar);

  window.addEventListener('scroll', function() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrollPercent = (scrollTop / docHeight) * 100;
    progressBar.style.width = scrollPercent + '%';
  });
}

// Add glow effect on hover for premium feel
function addHoverGlowEffect() {
  const premiumElements = document.querySelectorAll('.collection-card, .product-card');
  
  premiumElements.forEach(element => {
    element.addEventListener('mousemove', function(e) {
      const rect = this.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const glow = document.createElement('div');
      glow.style.cssText = `
        position: absolute;
        width: 100px;
        height: 100px;
        background: radial-gradient(circle, rgba(212, 175, 55, 0.3) 0%, transparent 70%);
        pointer-events: none;
        border-radius: 50%;
        left: ${x - 50}px;
        top: ${y - 50}px;
        animation: fadeOut 0.6s ease forwards;
        z-index: 1;
      `;
      
      this.style.position = 'relative';
      this.appendChild(glow);
      
      setTimeout(() => {
        glow.remove();
      }, 600);
    });
  });
}

// Smooth scroll to sections
function smoothScrollToSection(sectionId) {
  const section = document.getElementById(sectionId);
  if (section) {
    section.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  }
}

// Lazy load images with fade-in effect
function lazyLoadImagesWithAnimation() {
  const images = document.querySelectorAll('img[loading="lazy"]');
  
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.classList.add('visible');
          observer.unobserve(img);
        }
      });
    }, { threshold: 0.1 });

    images.forEach(img => {
      img.classList.add('scroll-animate');
      imageObserver.observe(img);
    });
  }
}



// Add fadeOut animation keyframe
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeOut {
    from {
      opacity: 1;
    }
    to {
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);
