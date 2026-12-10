// 运行：node test.js
"use strict";
const assert = require("assert");
const { makePlan, makeTrainingPlan, bmiLabel, calculateMeals, topUpSuggestions } = require("./app.js");

// 增肌计划：175cm / 65kg / 25岁 / 男 / 每周3练 / 三餐
const gain = makePlan({ heightCm: 175, weightKg: 65, age: 25, sex: "male", trainingDays: 3, goal: "gain", meals: 3, targetWeightKg: 70 });
assert.strictEqual(gain.bmi, 21.2);
assert.strictEqual(gain.protein, 117); // 65 * 1.8
assert.strictEqual(gain.proteinPerMeal, 39);
assert.ok(gain.calories > gain.tdee, "增肌热量应高于维持热量");
assert.ok(gain.weeksToTarget > 0);

// 多餐：每餐蛋白更少
const gain5 = makePlan({ heightCm: 175, weightKg: 65, age: 25, sex: "male", trainingDays: 3, goal: "gain", meals: 5 });
assert.strictEqual(gain5.proteinPerMeal, 23);

// 减脂计划：热量低于维持，蛋白 2.0 克/公斤
const lose = makePlan({ heightCm: 175, weightKg: 80, age: 30, sex: "male", trainingDays: 3, goal: "lose", meals: 3 });
assert.strictEqual(lose.protein, 160);
assert.ok(lose.calories < lose.tdee);
assert.ok(lose.calories >= lose.bmr, "减脂热量不应低于基础代谢");

// 没填身高体重时不生成计划
assert.strictEqual(makePlan({ heightCm: "", weightKg: "" }), null);

// BMI 分级
assert.strictEqual(bmiLabel(17.7), "偏瘦");
assert.strictEqual(bmiLabel(21), "正常范围");
assert.strictEqual(bmiLabel(26), "超重");

// 三餐 + 两次加餐的蛋白合计
const meals = calculateMeals({
  oats: { breakfast: 1 }, egg: { breakfast: 2 }, milk: { breakfast: 1, snack1: 1 },
  proteinPowder: { snack2: 1 }, chicken: { lunch: 1 },
  rice: { lunch: 1.5, dinner: 1.5 }, banana: { lunch: 1 },
  beef: { dinner: 1.5 }, tofu: { dinner: 1 }
});
assert.strictEqual(meals.breakfast, 27);
assert.strictEqual(meals.snack1, 8);
assert.strictEqual(meals.lunch, 37);
assert.strictEqual(meals.snack2, 24);
assert.strictEqual(meals.dinner, 44);
assert.strictEqual(meals.total, 140);

// 补量建议
assert.ok(topUpSuggestions(10).length > 0);
assert.deepStrictEqual(topUpSuggestions(0), []);

// 训练安排
assert.ok(makeTrainingPlan(3, "gain").length >= 4);
assert.ok(makeTrainingPlan(0, "lose").length >= 1);

console.log("全部测试通过 ✅");
