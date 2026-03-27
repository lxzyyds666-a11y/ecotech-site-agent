const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");
const navLinks = [...document.querySelectorAll(".site-nav a")];
const sections = [...document.querySelectorAll("main section[id]")];
const revealTargets = [...document.querySelectorAll(".service-card, .scenario-card, .timeline-item, .boundary-box, .faq-item, .contact-card, .contact-aside")];
const briefForm = document.querySelector("#brief-form");
const briefOutput = document.querySelector("#brief-output");
const formStatus = document.querySelector("#form-status");
const copyBriefButton = document.querySelector("#copy-brief");
const mailBriefButton = document.querySelector("#mail-brief");

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const expanded = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", String(!expanded));
    siteNav.classList.toggle("is-open", !expanded);
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navToggle.setAttribute("aria-expanded", "false");
      siteNav.classList.remove("is-open");
    });
  });
}

const setActiveLink = () => {
  const scrollY = window.scrollY + 120;

  sections.forEach((section) => {
    const top = section.offsetTop;
    const bottom = top + section.offsetHeight;
    const link = document.querySelector(`.site-nav a[href="#${section.id}"]`);

    if (!link) {
      return;
    }

    link.classList.toggle("is-active", scrollY >= top && scrollY < bottom);
  });
};

window.addEventListener("scroll", setActiveLink, { passive: true });
window.addEventListener("load", setActiveLink);

if ("IntersectionObserver" in window) {
  revealTargets.forEach((item) => item.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  revealTargets.forEach((item) => observer.observe(item));
}

const buildBrief = (formData) => {
  const rows = [
    "生态项目需求简表",
    "",
    `联系人：${formData.get("name") || ""}`,
    `联系方式：${formData.get("contact") || ""}`,
    `项目区域：${formData.get("region") || "未填写"}`,
    `所需支持：${formData.get("service") || "未填写"}`,
    `期望交付时间：${formData.get("deadline") || "未填写"}`,
    "",
    "项目说明：",
    `${formData.get("message") || ""}`,
    "",
    "备注：",
    "如涉及野外调查，请同时说明项目地点、时间窗口和现场条件，便于评估是否可承接。"
  ];

  return rows.join("\n");
};

if (briefForm && briefOutput && formStatus) {
  briefForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!briefForm.reportValidity()) {
      formStatus.textContent = "请先补全必填项。";
      return;
    }

    const formData = new FormData(briefForm);
    const brief = buildBrief(formData);
    briefOutput.value = brief;
    formStatus.textContent = "需求简表已生成，可直接复制，或尝试调用本地邮件客户端。";
  });
}

if (copyBriefButton && briefOutput && formStatus) {
  copyBriefButton.addEventListener("click", async () => {
    if (!briefOutput.value) {
      formStatus.textContent = "请先生成需求简表。";
      return;
    }

    try {
      await navigator.clipboard.writeText(briefOutput.value);
      formStatus.textContent = "需求简表已复制。";
    } catch (error) {
      briefOutput.focus();
      briefOutput.select();
      formStatus.textContent = "复制失败，请手动选择生成结果后复制。";
    }
  });
}

if (mailBriefButton && briefOutput && formStatus) {
  mailBriefButton.addEventListener("click", () => {
    if (!briefOutput.value) {
      formStatus.textContent = "请先生成需求简表。";
      return;
    }

    const subject = encodeURIComponent("生态项目需求沟通");
    const body = encodeURIComponent(briefOutput.value);
    window.location.href = `mailto:2811703532@qq.com?subject=${subject}&body=${body}`;
    formStatus.textContent = "已尝试通过默认邮件客户端发送到 2811703532@qq.com；如未生效，请复制生成结果后手动发送。";
  });
}
