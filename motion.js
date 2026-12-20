import gsap from "gsap";
export function reveal() {
  blend();
  const hero = document.querySelector(".hero"),
    salon = document.querySelector(".salon");
  const sequence = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: {
      trigger: ".overture",
      start: "top -22%",
      endTrigger: "#fragrance",
      end: "top top",
      scrub: 0.52,
      invalidateOnRefresh: true,
    },
    onUpdate() {
      const isOpen = sequence.progress() > 0.48;
      hero.inert = isOpen;
      salon.inert = !isOpen;
    },
  });
  sequence
    .to(".campaign", { scale: 1.24, xPercent: -5, duration: 0.55 }, 0)
    .to(
      ".lead > :not(.vessel),.under",
      { opacity: 0, yPercent: -16, duration: 0.26 },
      0,
    )
    .to(hero, { autoAlpha: 0, duration: 0.44 }, 0.11)
    .from(".setting", { scale: 1.25, opacity: 0.25, duration: 0.7 }, 0.18)
    .from(
      ".bottleFocus",
      {
        scale: 0.64,
        xPercent: 16,
        yPercent: 12,
        opacity: 0,
        duration: 0.55,
        ease: "power2.out",
      },
      0.31,
    )
    .from(
      ".royalCopy > *",
      {
        autoAlpha: 0,
        y: 42,
        stagger: 0.054,
        duration: 0.26,
        ease: "power2.out",
      },
      0.5,
    )
    .from(
      ".purchase > *",
      {
        autoAlpha: 0,
        y: 35,
        stagger: 0.053,
        duration: 0.24,
        ease: "power2.out",
      },
      0.59,
    )
    .from(".inspect", { autoAlpha: 0, y: 12, duration: 0.18 }, 0.82);
}

export function blend() {
  const zones = [
    ["#editions", ".folio", ".salon"],
    [".houseRun", "#house", ".folio"],
    ["#notes", ".pin", "#house"],
    ["#ritual", "#ritual", ".pin"],
  ];
  for (const [trigger, layer, previous] of zones) {
    const stage = document.querySelector(layer);
    const under = document.querySelector(previous);

    const driver = { value: 0 };
    function update() {
      const v = driver.value;
      if (trigger === "#notes") stage.toggleAttribute("data-entered", v === 1);
      stage.style.setProperty("--lip", -42 * Math.pow(v, 4) + "%");
      stage.style.setProperty("--feather", 42 - 42 * Math.pow(v, 4) + "%");
      under.style.opacity = 1 - 0.87 * v * v;
      // Fade the foreground earlier than the environment to prevent double exposures.
      const visibility = Math.max(0, 1 - Math.pow(v / 0.51, 2));
      under.style.setProperty("--leave", visibility);
      under.style.setProperty("--retreat", -76 * v + "px");
      stage.style.setProperty(
        "--enter",
        Math.min(1, Math.max(0, (v - 0.28) / 0.38)),
      );
    }
    update();
    gsap.to(driver, {
      value: 1,
      ease: "none",
      onUpdate: update,
      scrollTrigger: {
        trigger,
        start: "top bottom",
        end: "top top",
        scrub: true,
      },
    });
  }
}
