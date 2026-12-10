"use strict";

// input: { heightCm, weightKg, age, sex, trainingDays, goal, targetWeightKg, meals }
function makePlan(input) {
  var heightCm = Number(input.heightCm), weightKg = Number(input.weightKg);
  if (!heightCm || !weightKg) return null;
  var age = Number(input.age) || 25;
  var bmi = weightKg / Math.pow(heightCm / 100, 2);
  var bmr = 10 * weightKg + 6.25 * heightCm - 5 * age + (input.sex === "female" ? -161 : 5);
  var days = Number(input.trainingDays) || 0;
  var factor = days === 0 ? 1.2 : days <= 2 ? 1.375 : days <= 4 ? 1.55 : days <= 5 ? 1.725 : 1.9;
  var tdee = bmr * factor;
  var calories, proteinPerKg, weeklyChangeKg;
  if (input.goal === "gain") {
    calories = tdee + 300; proteinPerKg = 1.8; weeklyChangeKg = 300 * 7 / 7700;
  } else if (input.goal === "lose") {
    calories = Math.max(tdee - 450, bmr); proteinPerKg = 2.0;
    weeklyChangeKg = -(tdee - calories) * 7 / 7700;
  } else {
    calories = tdee; proteinPerKg = 1.6; weeklyChangeKg = 0;
  }
  var protein = proteinPerKg * weightKg;
  var fat = 0.8 * weightKg;
  var carbs = Math.max(0, (calories - protein * 4 - fat * 9) / 4);
  var weeksToTarget = null;
  var targetWeightKg = Number(input.targetWeightKg);
  if (targetWeightKg && weeklyChangeKg !== 0) {
    var diff = targetWeightKg - weightKg;
    if ((diff > 0 && weeklyChangeKg > 0) || (diff < 0 && weeklyChangeKg < 0)) {
      weeksToTarget = Math.ceil(Math.abs(diff / weeklyChangeKg));
    }
  }
  function r0(n) { return Math.round(n); }
  function r1(n) { return Math.round(n * 10) / 10; }
  return { bmi: r1(bmi), bmr: r0(bmr), tdee: r0(tdee), calories: r0(calories),
    protein: r0(protein), proteinPerMeal: r0(protein / (Number(input.meals) || 3)), meals: Number(input.meals) || 3, fat: r0(fat), carbs: r0(carbs),
    weeklyChangeKg: r1(weeklyChangeKg), weeksToTarget: weeksToTarget };
}

// 按训练天数生成一周训练安排（纯逻辑，方便测试）
function makeTrainingPlan(days, goal) {
  days = Number(days) || 0;
  if (days === 0) return ["先从每周 2–3 次全身训练开始，动作学会了再加量。"];
  var splits = {
    2: ["周一：全身（深蹲、卧推、划船）", "周四：全身（硬拉、肩推、高位下拉）"],
    3: ["周一：胸 + 三头", "周三：背 + 二头", "周五：腿 + 肩"],
    5: ["周一：胸", "周二：背", "周三：休息或有氧", "周四：腿", "周五：肩 + 手臂"],
    6: ["周一：推（胸肩三头）", "周二：拉（背二头）", "周三：腿", "周四：推", "周五：拉", "周六：腿"]
  };
  var plan = splits[days] || splits[3];
  var note = goal === "lose"
    ? "减脂期重量别降太多，保住力量就是保住肌肉；有氧放在力量训练之后或休息日。"
    : "增肌期每个动作做到接近力竭、留 1–2 次余力，能多做一次或加一点重量就是进步。";
  return plan.concat([note]);
}

function bmiLabel(bmi) {
  if (bmi < 18.5) return "偏瘦";
  if (bmi < 24) return "正常范围";
  if (bmi < 28) return "超重";
  return "肥胖";
}

var FOODS = [
  { id: "egg", name: "鸡蛋", unit: "1 个 · 约 6 克", protein: 6 },
  { id: "milk", name: "牛奶", unit: "250 毫升 · 约 8 克", protein: 8 },
  { id: "proteinPowder", name: "蛋白粉", unit: "1 勺 · 约 24 克", protein: 24 },
  { id: "chicken", name: "鸡胸", unit: "100 克 · 约 30 克", protein: 30 },
  { id: "beef", name: "牛肉", unit: "100 克 · 约 20 克", protein: 20 },
  { id: "fish", name: "鱼", unit: "100 克 · 约 19 克", protein: 19 },
  { id: "tofu", name: "豆腐", unit: "一份 · 约 8 克", protein: 8 },
  { id: "rice", name: "米饭", unit: "一碗 · 约 4 克", protein: 4 },
  { id: "oats", name: "麦片", unit: "三勺 · 约 7 克", protein: 7 },
  { id: "banana", name: "香蕉", unit: "一根 · 约 1 克", protein: 1 },
  { id: "burger", name: "牛肉汉堡", unit: "一个 · 约 22 克", protein: 22 }
];

var TOP_UPS = [
  { name: "1 个鸡蛋", protein: 6 },
  { name: "牛奶一杯（250 毫升）", protein: 8 },
  { name: "牛奶一杯 + 1 个鸡蛋", protein: 14 },
  { name: "半块鸡胸（约 50 克）", protein: 15 },
  { name: "半块牛肉或鱼（约 50 克）", protein: 10 },
  { name: "一勺蛋白粉", protein: 24 }
];

function calculateMeals(quantities) {
  var breakfast = 0, snack1 = 0, lunch = 0, snack2 = 0, dinner = 0;
  FOODS.forEach(function (food) {
    var q = quantities[food.id] || {};
    breakfast += (Number(q.breakfast) || 0) * food.protein;
    snack1 += (Number(q.snack1) || 0) * food.protein;
    lunch += (Number(q.lunch) || 0) * food.protein;
    snack2 += (Number(q.snack2) || 0) * food.protein;
    dinner += (Number(q.dinner) || 0) * food.protein;
  });
  function r1(n) { return Math.round(n * 10) / 10; }
  return { breakfast: r1(breakfast), snack1: r1(snack1), lunch: r1(lunch), snack2: r1(snack2),
    dinner: r1(dinner), total: r1(breakfast + snack1 + lunch + snack2 + dinner) };
}

function topUpSuggestions(gap) {
  if (gap <= 0) return [];
  return TOP_UPS.filter(function (t) { return t.protein >= gap - 2; }).slice(0, 3);
}

if (typeof document !== "undefined") {
  var goal = "gain";
  var meals = 3;
  var currentProteinTarget = 90;

  document.querySelectorAll("[data-goal]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      goal = btn.getAttribute("data-goal");
      document.querySelectorAll("[data-goal]").forEach(function (b) { b.classList.toggle("active", b === btn); });
      renderPlan();
    });
  });

  document.querySelectorAll("[data-meals]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      meals = Number(btn.getAttribute("data-meals"));
      document.querySelectorAll("[data-meals]").forEach(function (b) { b.classList.toggle("active", b === btn); });
      document.querySelectorAll(".breakfast-col").forEach(function (el) {
        el.style.display = meals >= 3 ? "" : "none";
      });
      document.querySelectorAll(".snack-col").forEach(function (el) {
        el.style.display = meals === 5 ? "" : "none";
      });
      renderPlan();
    });
  });

  function readPlanInput() {
    var weight = Number(document.getElementById("weight").value);
    if (document.getElementById("weightUnit").value === "jin") weight = weight / 2;
    return { heightCm: document.getElementById("height").value, weightKg: weight,
      age: document.getElementById("age").value, sex: document.getElementById("sex").value,
      trainingDays: document.getElementById("trainingDays").value, goal: goal,
      targetWeightKg: document.getElementById("targetWeight").value, meals: meals };
  }

  function renderPlan() {
    var plan = makePlan(readPlanInput());
    var box = document.getElementById("plan");
    if (!plan) {
      box.textContent = "填好身高和体重，这里就会生成你的计划。";
      currentProteinTarget = 90; renderMeals(); return;
    }
    currentProteinTarget = plan.protein;
    var goalName = goal === "gain" ? "增肌" : goal === "lose" ? "减脂" : "维持";
    var html = "<div class='big'>你的" + goalName + "计划</div>" +
      "<p>BMI 约 " + plan.bmi + "（" + bmiLabel(plan.bmi) + "）· 维持热量约 " + plan.tdee + " 大卡/天</p>" +
      "<div class='nums'>" +
      "<div><b>" + plan.calories + "</b><small>每天热量（大卡）</small></div>" +
      "<div><b>" + plan.protein + " 克</b><small>每天蛋白 · 每餐约 " + plan.proteinPerMeal + " 克</small></div>" +
      "<div><b>" + plan.carbs + " 克</b><small>每天碳水（米饭面条等）</small></div>" +
      "<div><b>" + plan.fat + " 克</b><small>每天脂肪</small></div></div><ul>";
    if (goal === "gain") {
      html += "<li>在维持热量上每天多吃约 300 大卡，体重预计每周涨约 " + plan.weeklyChangeKg + " 公斤，涨太快容易长脂肪。</li>" +
        "<li>每周训练 3 次左右，动作慢慢加重量；睡够觉，肌肉是在休息时长的。</li>";
    } else if (goal === "lose") {
      html += "<li>在维持热量下每天少吃约 450 大卡，体重预计每周降约 " + Math.abs(plan.weeklyChangeKg) + " 公斤。</li>" +
        "<li>蛋白吃够 + 坚持力量训练，才能减脂肪、少掉肌肉。</li>";
    } else {
      html += "<li>按维持热量吃，体重基本稳定，适合先把训练习惯练起来。</li>";
    }
    html += "<li>" + (meals === 5 ? "多餐吃法：早餐、加餐、午餐、加餐、晚餐共 5 餐" : meals === 3 ? "三餐吃法：早餐、午餐、晚餐" : "两餐吃法：午餐、晚餐") +
      "，每餐约 " + plan.proteinPerMeal + " 克蛋白。增肌吃多餐的好处是每餐不用塞太撑，全天总量更容易吃够；加餐用牛奶、鸡蛋、蛋白粉、香蕉这种方便的就行。</li>" +
      "<li>每周称 2–3 次体重看平均值；连续 2–3 周没变化，就把每天热量加减 150 大卡再观察。</li>";
    if (plan.weeksToTarget) html += "<li>按这个速度，到目标体重大约需要 " + plan.weeksToTarget + " 周。</li>";
    html += "</ul><p style='margin:12px 0 4px'><strong>一周训练安排参考</strong></p><ul>" +
      makeTrainingPlan(document.getElementById("trainingDays").value, goal).map(function (line) {
        return "<li>" + line + "</li>";
      }).join("");
    html += "</ul>";
    box.innerHTML = html;
    renderMeals();
  }

  var tbody = document.getElementById("foods");
  FOODS.forEach(function (food) {
    var tr = document.createElement("tr");
    tr.innerHTML = "<td>" + food.name + "<span class='unit'>" + food.unit + "</span></td>" +
      "<td class='num breakfast-col'><input type='number' min='0' step='0.5' value='0' data-food='" + food.id + "' data-meal='breakfast'></td>" +
      "<td class='num snack-col' style='display:none'><input type='number' min='0' step='0.5' value='0' data-food='" + food.id + "' data-meal='snack1'></td>" +
      "<td class='num'><input type='number' min='0' step='0.5' value='0' data-food='" + food.id + "' data-meal='lunch'></td>" +
      "<td class='num snack-col' style='display:none'><input type='number' min='0' step='0.5' value='0' data-food='" + food.id + "' data-meal='snack2'></td>" +
      "<td class='num'><input type='number' min='0' step='0.5' value='0' data-food='" + food.id + "' data-meal='dinner'></td>";
    tbody.appendChild(tr);
  });

  function readQuantities() {
    var quantities = {};
    document.querySelectorAll("input[data-food]").forEach(function (input) {
      var id = input.getAttribute("data-food");
      quantities[id] = quantities[id] || {};
      quantities[id][input.getAttribute("data-meal")] = Number(input.value) || 0;
    });
    return quantities;
  }

  function renderMeals() {
    var quantities = readQuantities();
    Object.keys(quantities).forEach(function (id) {
      if (meals === 2) quantities[id].breakfast = 0;
      if (meals !== 5) { quantities[id].snack1 = 0; quantities[id].snack2 = 0; }
    });
    var r = calculateMeals(quantities);
    var target = currentProteinTarget;
    var pct = Math.min(100, target > 0 ? (r.total / target) * 100 : 100);
    var html = (meals >= 3 ? "早餐约 <strong>" + r.breakfast + "</strong> 克 · " : "") +
      (meals === 5 ? "加餐1约 <strong>" + r.snack1 + "</strong> 克 · " : "") +
      "午餐约 <strong>" + r.lunch + "</strong> 克 · " +
      (meals === 5 ? "加餐2约 <strong>" + r.snack2 + "</strong> 克 · " : "") +
      "晚餐约 <strong>" + r.dinner +
      "</strong> 克<br>全天约 <strong>" + r.total + "</strong> 克 / 目标 " + target + " 克" +
      "<div class='bar'><div style='width:" + pct + "%'></div></div>";
    if (r.total >= target) {
      html += "<span class='ok'>蛋白达标了。</span>";
    } else {
      var gap = Math.round((target - r.total) * 10) / 10;
      html += "<span class='low'>还差约 " + gap + " 克。</span>";
      var suggestions = topUpSuggestions(gap);
      if (suggestions.length) {
        html += "<br>简单补法，任选一个：<ul>" + suggestions.map(function (s) {
          return "<li>" + s.name + "（约 " + s.protein + " 克）</li>";
        }).join("") + "</ul>";
      }
    }
    document.getElementById("mealResult").innerHTML = html;
  }

  document.querySelectorAll("input, select").forEach(function (el) {
    el.addEventListener("input", function () {
      if (el.hasAttribute("data-food")) renderMeals(); else renderPlan();
    });
  });

  document.getElementById("resetBtn").addEventListener("click", function () {
    document.querySelectorAll("input[data-food]").forEach(function (i) { i.value = 0; });
    renderMeals();
  });

  document.getElementById("exampleBtn").addEventListener("click", function () {
    document.getElementById("height").value = 175;
    document.getElementById("weight").value = 65;
    document.getElementById("weightUnit").value = "kg";
    document.getElementById("age").value = 25;
    var example = { oats: { breakfast: 1 }, egg: { breakfast: 2 }, milk: { breakfast: 1, snack1: 1 },
      proteinPowder: { snack2: 1 },
      chicken: { lunch: 1 }, rice: { lunch: 1.5, dinner: 1.5 }, banana: { lunch: 1 },
      beef: { dinner: 1.5 }, tofu: { dinner: 1 } };
    document.querySelectorAll("input[data-food]").forEach(function (input) {
      var q = example[input.getAttribute("data-food")] || {};
      input.value = q[input.getAttribute("data-meal")] || 0;
    });
    renderPlan();
  });

  // ---------- 自定义食物 ----------
  function loadCustomFoods() {
    try {
      var saved = JSON.parse(localStorage.getItem("fitness-custom-foods") || "[]");
      saved.forEach(function (f) {
        if (!FOODS.some(function (x) { return x.id === f.id; })) FOODS.push(f);
      });
    } catch (e) {}
  }
  function renderFoodRows() {
    var quantities = readQuantities();
    tbody.innerHTML = "";
    FOODS.forEach(function (food) {
      var tr = document.createElement("tr");
      tr.innerHTML = "<td>" + food.name + "<span class='unit'>" + food.unit + "</span></td>" +
        "<td class='num breakfast-col'><input type='number' min='0' step='0.5' value='0' data-food='" + food.id + "' data-meal='breakfast'></td>" +
        "<td class='num snack-col'><input type='number' min='0' step='0.5' value='0' data-food='" + food.id + "' data-meal='snack1'></td>" +
        "<td class='num'><input type='number' min='0' step='0.5' value='0' data-food='" + food.id + "' data-meal='lunch'></td>" +
        "<td class='num snack-col'><input type='number' min='0' step='0.5' value='0' data-food='" + food.id + "' data-meal='snack2'></td>" +
        "<td class='num'><input type='number' min='0' step='0.5' value='0' data-food='" + food.id + "' data-meal='dinner'></td>";
      tbody.appendChild(tr);
    });
    document.querySelectorAll("input[data-food]").forEach(function (input) {
      var q = quantities[input.getAttribute("data-food")] || {};
      input.value = q[input.getAttribute("data-meal")] || 0;
      input.addEventListener("input", renderMeals);
    });
    document.querySelectorAll(".breakfast-col").forEach(function (el) { el.style.display = meals >= 3 ? "" : "none"; });
    document.querySelectorAll(".snack-col").forEach(function (el) { el.style.display = meals === 5 ? "" : "none"; });
  }
  loadCustomFoods();
  renderFoodRows();

  document.getElementById("addFoodBtn").addEventListener("click", function () {
    var name = document.getElementById("customFoodName").value.trim();
    var protein = Number(document.getElementById("customFoodProtein").value);
    if (!name || !protein) { alert("先填食物名字和每份蛋白克数"); return; }
    var food = { id: "custom-" + Date.now(), name: name, unit: "一份 · 约 " + protein + " 克", protein: protein };
    FOODS.push(food);
    try {
      var saved = JSON.parse(localStorage.getItem("fitness-custom-foods") || "[]");
      saved.push(food);
      localStorage.setItem("fitness-custom-foods", JSON.stringify(saved));
    } catch (e) {}
    document.getElementById("customFoodName").value = "";
    document.getElementById("customFoodProtein").value = "";
    renderFoodRows(); renderMeals();
  });

  // ---------- 历史记录 + 体重趋势 ----------
  function loadHistory() {
    try { return JSON.parse(localStorage.getItem("fitness-history") || "[]"); } catch (e) { return []; }
  }
  function saveHistory(list) {
    try { localStorage.setItem("fitness-history", JSON.stringify(list)); } catch (e) {}
  }
  function drawChart(list) {
    var canvas = document.getElementById("weightChart");
    var ctx = canvas.getContext("2d");
    var w = canvas.width = canvas.offsetWidth * 2;
    var h = canvas.height = 320;
    ctx.clearRect(0, 0, w, h);
    var points = list.filter(function (r) { return r.weightKg; });
    ctx.font = "26px sans-serif"; ctx.fillStyle = "#888";
    if (points.length < 2) { ctx.fillText("保存至少 2 条带体重的记录，这里会画出体重趋势", 16, 60); return; }
    var weights = points.map(function (r) { return r.weightKg; });
    var min = Math.min.apply(null, weights) - 1, max = Math.max.apply(null, weights) + 1;
    ctx.strokeStyle = "#0f9d63"; ctx.lineWidth = 4; ctx.beginPath();
    points.forEach(function (r, i) {
      var x = 30 + (w - 60) * (points.length === 1 ? 0.5 : i / (points.length - 1));
      var y = h - 40 - (h - 90) * (r.weightKg - min) / (max - min);
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
    ctx.fillStyle = "#0b7a8c";
    points.forEach(function (r, i) {
      var x = 30 + (w - 60) * i / (points.length - 1);
      var y = h - 40 - (h - 90) * (r.weightKg - min) / (max - min);
      ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = "#888";
    ctx.fillText(max.toFixed(1) + " kg", 16, 36);
    ctx.fillText(min.toFixed(1) + " kg", 16, h - 14);
  }
  function renderHistory() {
    var list = loadHistory();
    var ul = document.getElementById("historyList");
    ul.innerHTML = list.length ? "" : "<li>还没有记录，填好体重和食物后点「保存今天记录」。</li>";
    list.slice().reverse().forEach(function (r) {
      var li = document.createElement("li");
      li.innerHTML = "<span>" + r.date + "</span><span>" +
        (r.weightKg ? r.weightKg + " kg · " : "") + "蛋白 " + r.proteinTotal + "/" + r.proteinTarget + " 克</span>";
      ul.appendChild(li);
    });
    drawChart(list);
  }
  document.getElementById("saveRecordBtn").addEventListener("click", function () {
    var input = readPlanInput();
    var quantities = readQuantities();
    if (meals === 2) Object.keys(quantities).forEach(function (id) { quantities[id].breakfast = 0; });
    if (meals !== 5) Object.keys(quantities).forEach(function (id) { quantities[id].snack1 = 0; quantities[id].snack2 = 0; });
    var r = calculateMeals(quantities);
    var today = new Date();
    var date = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, "0") + "-" + String(today.getDate()).padStart(2, "0");
    var list = loadHistory().filter(function (x) { return x.date !== date; });
    list.push({ date: date, weightKg: input.weightKg ? Math.round(input.weightKg * 10) / 10 : null,
      proteinTotal: r.total, proteinTarget: currentProteinTarget, goal: goal, meals: meals });
    list.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    saveHistory(list); renderHistory();
  });
  document.getElementById("clearHistoryBtn").addEventListener("click", function () {
    if (confirm("确定清空全部历史记录吗？")) { saveHistory([]); renderHistory(); }
  });

  // ---------- 导出 / 导入 ----------
  document.getElementById("exportBtn").addEventListener("click", function () {
    var data = { history: loadHistory(),
      customFoods: JSON.parse(localStorage.getItem("fitness-custom-foods") || "[]") };
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "fitness-plan-data.json";
    a.click();
    URL.revokeObjectURL(a.href);
  });
  document.getElementById("importFile").addEventListener("change", function (event) {
    var file = event.target.files[0];
    if (!file) return;
    file.text().then(function (text) {
      var data = JSON.parse(text);
      if (Array.isArray(data.history)) saveHistory(data.history);
      if (Array.isArray(data.customFoods)) {
        localStorage.setItem("fitness-custom-foods", JSON.stringify(data.customFoods));
        loadCustomFoods(); renderFoodRows();
      }
      renderHistory(); renderMeals();
      alert("导入成功");
    }).catch(function () { alert("这个文件读不了，确认是导出的 JSON 文件"); });
  });

  renderHistory();

  renderPlan();
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { makePlan: makePlan, makeTrainingPlan: makeTrainingPlan, bmiLabel: bmiLabel, FOODS: FOODS,
    calculateMeals: calculateMeals, topUpSuggestions: topUpSuggestions };
}
