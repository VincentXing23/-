(function () {
  "use strict";

  const form = document.querySelector("#planner-form");
  const participantsContainer = document.querySelector("#participants");
  const workdayParticipantsContainer = document.querySelector("#workday-participants");
  const personTemplate = document.querySelector("#person-template");
  const workdayPersonTemplate = document.querySelector("#workday-person-template");
  const output = document.querySelector("#prompt-output");
  const formMessage = document.querySelector("#form-message");
  const copyStatus = document.querySelector("#copy-status");
  const copyButton = document.querySelector("#copy-prompt");
  const downloadButton = document.querySelector("#download-prompt");

  const fields = {
    city: document.querySelector("#city"),
    meetTime: document.querySelector("#meet-time"),
    budget: document.querySelector("#budget"),
    diet: document.querySelector("#diet"),
    foodPreference: document.querySelector("#food-preference"),
    placePreference: document.querySelector("#place-preference"),
    specialNeeds: document.querySelector("#special-needs"),
    allowRestaurants: document.querySelector("#allow-restaurants"),
  };

  const defaults = {
    mode: "standard",
    city: "上海",
    meetTime: "",
    budget: "人均 100-220 元",
    diet: "",
    foodPreference: "",
    placePreference: "交通公平、地铁方便、可聊天",
    specialNeeds: "",
    allowRestaurants: "否",
    people: [
      { code: "A", origin: "", transport: "公共交通", limit: "" },
      { code: "B", origin: "", transport: "公共交通", limit: "" },
    ],
  };

  const workdayDefaults = {
    mode: "workday",
    city: "上海",
    meetTime: "",
    budget: "人均 100-220 元",
    diet: "",
    foodPreference: "",
    placePreference: "交通公平、少等待、回家方便、可聊天",
    specialNeeds: "无",
    allowRestaurants: "否",
    people: [
      { code: "A", company: "", home: "", offTime: "18:00", transport: "公共交通", limit: "" },
      { code: "B", company: "", home: "", offTime: "18:00", transport: "公共交通", limit: "" },
    ],
  };

  const example = {
    mode: "standard",
    city: "上海",
    meetTime: "周五 19:00",
    budget: "人均 120-220 元",
    diet: "不吃辣；其中一人偏清淡",
    foodPreference: "粤菜、江浙菜、日料、茶餐厅、商场内餐厅",
    placePreference: "封闭商场、地铁直达、少步行、换乘少",
    specialNeeds: "雨天尽量少淋雨，最好有地铁连通或室内通道",
    allowRestaurants: "否",
    people: [
      { code: "A", origin: "徐家汇", transport: "公共交通", limit: "步行不超过 800 米" },
      { code: "B", origin: "静安寺", transport: "公共交通", limit: "换乘不超过 2 次" },
      { code: "C", origin: "五角场", transport: "公共交通", limit: "无" },
    ],
  };

  const workdayExample = {
    ...workdayDefaults,
    meetTime: "周三晚间，由双方下班时间推算",
    budget: "人均 120-220 元",
    foodPreference: "江浙菜、粤菜、商场内餐厅",
    specialNeeds: "双方到场等待差尽量不超过 20 分钟",
    people: [
      { code: "A", company: "陆家嘴", home: "徐家汇", offTime: "18:00", transport: "公共交通", limit: "步行不超过 800 米" },
      { code: "B", company: "虹桥商务区", home: "静安寺", offTime: "18:30", transport: "公共交通", limit: "换乘不超过 2 次" },
    ],
  };

  function trimOr(value, fallback) {
    const trimmed = value.trim();
    return trimmed || fallback;
  }

  function personLetter(index) {
    return index < 26 ? String.fromCharCode(65 + index) : `P${index + 1}`;
  }

  function addPerson(person = {}) {
    const fragment = personTemplate.content.cloneNode(true);
    const card = fragment.querySelector(".person-card");
    const currentCount = participantsContainer.children.length;

    card.querySelector(".person-code").value = person.code || personLetter(currentCount);
    card.querySelector(".person-origin").value = person.origin || "";
    card.querySelector(".person-transport").value = person.transport || "公共交通";
    card.querySelector(".person-limit").value = person.limit || "";
    participantsContainer.appendChild(fragment);
    refreshPersonLabels();
  }

  function addWorkdayPerson(person = {}, index = workdayParticipantsContainer.children.length) {
    const fragment = workdayPersonTemplate.content.cloneNode(true);
    const card = fragment.querySelector(".workday-person-card");
    card.querySelector(".person-index").textContent = `参与人 ${index + 1}`;
    card.querySelector(".person-code").value = person.code || personLetter(index);
    card.querySelector(".person-company").value = person.company || "";
    card.querySelector(".person-home").value = person.home || "";
    card.querySelector(".person-off-time").value = person.offTime || "18:00";
    card.querySelector(".person-transport").value = person.transport || "公共交通";
    card.querySelector(".person-limit").value = person.limit || "";
    workdayParticipantsContainer.appendChild(fragment);
  }

  function refreshPersonLabels() {
    const cards = [...participantsContainer.querySelectorAll(".person-card")];
    cards.forEach((card, index) => {
      card.querySelector(".person-index").textContent = `参与人 ${index + 1}`;
      card.querySelector(".remove-person").hidden = cards.length === 1;
    });
  }

  function getPeople() {
    return [...participantsContainer.querySelectorAll(".person-card")]
      .map((card, index) => ({
        code: trimOr(card.querySelector(".person-code").value, personLetter(index)),
        origin: card.querySelector(".person-origin").value.trim(),
        transport: card.querySelector(".person-transport").value,
        limit: trimOr(card.querySelector(".person-limit").value, "无"),
      }))
      .filter((person) => person.origin);
  }

  function getWorkdayPeople() {
    return [...workdayParticipantsContainer.querySelectorAll(".workday-person-card")].map((card, index) => ({
      code: trimOr(card.querySelector(".person-code").value, personLetter(index)),
      company: card.querySelector(".person-company").value.trim(),
      home: card.querySelector(".person-home").value.trim(),
      offTime: trimOr(card.querySelector(".person-off-time").value, "18:00"),
      transport: card.querySelector(".person-transport").value,
      limit: trimOr(card.querySelector(".person-limit").value, "无"),
    }));
  }

  function readForm() {
    const mode = document.querySelector('input[name="plannerMode"]:checked').value;
    return {
      mode,
      city: trimOr(fields.city.value, "上海"),
      meetTime: trimOr(fields.meetTime.value, "工作日晚上"),
      budget: trimOr(fields.budget.value, "人均 100-220 元"),
      diet: trimOr(fields.diet.value, "无"),
      foodPreference: trimOr(fields.foodPreference.value, "无"),
      placePreference: trimOr(fields.placePreference.value, "交通公平、地铁方便、可聊天"),
      specialNeeds: trimOr(fields.specialNeeds.value, "无"),
      allowRestaurants: fields.allowRestaurants.value || "否",
      people: mode === "workday" ? getWorkdayPeople() : getPeople(),
    };
  }

  function formatWorkdayPeople(people) {
    return people.map((person, index) => `${index + 1}. 代号：${person.code}
   公司：${person.company}
   家：${person.home}
   下班时间：${person.offTime}
   出行方式：${person.transport}
   特殊限制：${person.limit}`).join("\n\n");
  }

  function formatPeople(people) {
    return people
      .map(
        (person, index) => `${index + 1}. 代号：${person.code}
   出发地：${person.origin}
   交通方式：${person.transport}
   特殊限制：${person.limit}`,
      )
      .join("\n\n");
  }

  // 仅收录已核实的入口：cityId 只保留多来源确认的少数城市，其余城市仅提供稳定的拼音首页链接。
  const DIANPING_CITIES = {
    上海: { path: "shanghai", id: 1 },
    北京: { path: "beijing", id: 2 },
    广州: { path: "guangzhou", id: 4 },
    杭州: { path: "hangzhou", id: 3 },
    深圳: { path: "shenzhen" },
    南京: { path: "nanjing" },
    成都: { path: "chengdu" },
    重庆: { path: "chongqing" },
    天津: { path: "tianjin" },
    武汉: { path: "wuhan" },
    西安: { path: "xian" },
    苏州: { path: "suzhou" },
    长沙: { path: "changsha" },
  };

  function normalizeCity(city) {
    return city.trim().replace(/市$/, "");
  }

  function parseCuisineKeywords(foodPreference) {
    return foodPreference
      .split(/[、，,;；/\/\s]+/)
      .map((keyword) => keyword.trim())
      .filter(
        (keyword) =>
          keyword &&
          keyword !== "无" &&
          keyword.length <= 6 &&
          !/商场|室内|环境|氛围|安静|包间|便宜/.test(keyword),
      )
      .slice(0, 3);
  }

  function buildDianpingSection(data) {
    if (data.allowRestaurants !== "是") return "";

    const city = normalizeCity(data.city);
    const entry = DIANPING_CITIES[city];
    const lines = [];

    if (entry) {
      lines.push(
        `- 城市首页：https://www.dianping.com/${entry.path}${entry.id ? `（关键词检索城市 ID：${entry.id}）` : ""}`,
      );
      if (entry.id) {
        parseCuisineKeywords(data.foodPreference).forEach((keyword) => {
          lines.push(`- ${keyword}：https://www.dianping.com/search/keyword/${entry.id}/0_${keyword}`);
        });
      }
    } else {
      lines.push(
        `- 未内置「${city}」的点评入口：请先打开 https://www.dianping.com 切换到该城市，再从地址栏读取城市 ID 用于关键词检索。`,
      );
    }

    return `

大众点评检索起点（“是否允许推荐具体餐厅”为“是”时，供餐厅核验工作流使用）：

${lines.join("\n")}

提示：以上为品类级入口；候选商圈确定后，可将关键词替换为「商圈名 + 品类」再次检索，如“静安寺 粤菜”。`;
  }

  function buildPrompt(data) {
    const isWorkday = data.mode === "workday";
    return `# 同城见面约饭地点规划

${window.MEETUP_PROMPT_CORE}

---

## 本次输入

使用模式：${isWorkday ? "二人工作日会晤" : "普通约饭"}

城市：${data.city}

见面时间：${data.meetTime}

参与人信息：

${isWorkday ? formatWorkdayPeople(data.people) : formatPeople(data.people)}

预算范围：${data.budget}

饮食忌口：${data.diet}

餐厅偏好：${data.foodPreference}

地点偏好：${data.placePreference}

特殊需求：${data.specialNeeds}

是否允许推荐具体餐厅：${data.allowRestaurants}${buildDianpingSection(data)}`;
  }

  function setFormData(data) {
    document.querySelector(`input[name="plannerMode"][value="${data.mode || "standard"}"]`).checked = true;
    updateMode(data.mode || "standard");
    Object.keys(fields).forEach((key) => {
      fields[key].value = data[key];
    });
    if (data.mode === "workday") {
      workdayParticipantsContainer.replaceChildren();
      data.people.forEach(addWorkdayPerson);
    } else {
      participantsContainer.replaceChildren();
      data.people.forEach(addPerson);
    }
    output.value = "";
    copyButton.disabled = true;
    downloadButton.disabled = true;
    formMessage.textContent = "";
    copyStatus.textContent = "";
  }

  function updateMode(mode) {
    const isWorkday = mode === "workday";
    document.querySelector("#standard-participants-section").hidden = isWorkday;
    document.querySelector("#workday-participants-section").hidden = !isWorkday;
    document.querySelector("#add-person").disabled = isWorkday;
    fields.meetTime.placeholder = isWorkday ? "可留空，由下班时间推算" : "如：周五 19:00";
    document.querySelector("#load-example").textContent = isWorkday ? "载入工作日示例" : "载入上海示例";
  }

  function showFormMessage(message, isSuccess = false) {
    formMessage.textContent = message;
    formMessage.classList.toggle("is-success", isSuccess);
  }

  function showCopyStatus(message, isSuccess = false) {
    copyStatus.textContent = message;
    copyStatus.classList.toggle("is-success", isSuccess);
  }

  async function copyPrompt() {
    if (!output.value) return;

    try {
      await navigator.clipboard.writeText(output.value);
    } catch (error) {
      output.focus();
      output.select();
      const copied = document.execCommand("copy");
      window.getSelection()?.removeAllRanges();
      if (!copied) throw error;
    }

    showCopyStatus("已复制，可以直接粘贴给大模型。", true);
    copyButton.textContent = "已复制";
    window.setTimeout(() => {
      copyButton.textContent = "复制 Prompt";
    }, 1800);
  }

  function downloadPrompt() {
    if (!output.value) return;

    const blob = new Blob([output.value], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "meetup-meal-planner-prompt.md";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showCopyStatus("Markdown 文件已下载。", true);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = readForm();

    if (data.mode === "standard" && !data.people.length) {
      showFormMessage("请至少填写一位参与人的出发地。");
      participantsContainer.querySelector(".person-origin")?.focus();
      return;
    }

    if (data.mode === "workday" && data.people.some((person) => !person.company || !person.home)) {
      showFormMessage("请填写两位参与人的公司和家。下班时间默认 18:00。");
      workdayParticipantsContainer.querySelector(".person-company:placeholder-shown, .person-home:placeholder-shown")?.focus();
      return;
    }

    output.value = buildPrompt(data);
    copyButton.disabled = false;
    downloadButton.disabled = false;
    showFormMessage(data.mode === "workday" ? "已生成二人工作日会晤 Prompt。" : `已生成包含 ${data.people.length} 位参与人的完整 Prompt。`, true);
    showCopyStatus("");

    if (window.innerWidth < 980) {
      document.querySelector(".output-panel").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  document.querySelector("#add-person").addEventListener("click", () => {
    addPerson();
    participantsContainer.lastElementChild.querySelector(".person-origin").focus();
  });

  participantsContainer.addEventListener("click", (event) => {
    const removeButton = event.target.closest(".remove-person");
    if (!removeButton || participantsContainer.children.length === 1) return;
    removeButton.closest(".person-card").remove();
    refreshPersonLabels();
  });

  document.querySelector("#load-example").addEventListener("click", () => {
    const mode = document.querySelector('input[name="plannerMode"]:checked').value;
    setFormData(mode === "workday" ? workdayExample : example);
    showFormMessage(mode === "workday" ? "工作日二人示例已载入，可继续修改。" : "上海示例已载入，可继续修改。", true);
  });

  document.querySelector("#reset-form").addEventListener("click", () => {
    setFormData(defaults);
    showFormMessage("已恢复默认值。", true);
  });

  copyButton.addEventListener("click", copyPrompt);
  downloadButton.addEventListener("click", downloadPrompt);

  document.querySelectorAll('input[name="plannerMode"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      const mode = radio.value;
      updateMode(mode);
      if (mode === "workday" && fields.placePreference.value === defaults.placePreference) {
        fields.placePreference.value = workdayDefaults.placePreference;
      } else if (mode === "standard" && fields.placePreference.value === workdayDefaults.placePreference) {
        fields.placePreference.value = defaults.placePreference;
      }
      if (mode === "workday" && !workdayParticipantsContainer.children.length) {
        workdayDefaults.people.forEach(addWorkdayPerson);
      }
      output.value = "";
      copyButton.disabled = true;
      downloadButton.disabled = true;
      showFormMessage("");
    });
  });

  defaults.people.forEach(addPerson);
  workdayDefaults.people.forEach(addWorkdayPerson);
  updateMode("standard");
})();
