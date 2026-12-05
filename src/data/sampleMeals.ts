import { FoodAnalysisResult } from '../types/nutrition';

export interface SampleMealPreset {
  id: string;
  label: string;
  shortTag: string;
  imageUrl: string;
  promptHint: string;
  precomputedAnalysis: FoodAnalysisResult;
}

export const SAMPLE_MEAL_PRESETS: SampleMealPreset[] = [
  {
    id: 'salmon-quinoa-bowl',
    label: 'Grilled Wild Salmon & Quinoa Bowl',
    shortTag: 'High Protein · Whole Food',
    imageUrl: '/src/assets/images/sample_salmon_quinoa_bowl_1793796046403.jpg',
    promptHint:
      'Grilled wild salmon fillet over steamed tri-color quinoa, sliced avocado, roasted sweet potato cubes, and steamed broccoli',
    precomputedAnalysis: {
      id: 'sample-salmon-quinoa-bowl',
      scannedAt: '2026-11-04T08:15:00Z',
      imageUrl: '/src/assets/images/sample_salmon_quinoa_bowl_1793796046403.jpg',
      dietaryGoalUsed: 'Balanced Health',
      foodName: 'Grilled Wild Salmon & Tri-Color Quinoa Bowl',
      category: 'Complete Whole-Food Meal',
      servingSizeEstimate: '1 full bowl (445g)',
      verdict: 'Good',
      healthScore: 94,
      verdictSummary:
        'An exceptionally nutrient-dense whole-food meal delivering 42g of complete bioavailable protein and rich marine Omega-3 fatty acids with slow-releasing complex carbohydrates. Low refined sugar and high soluble fiber promote sustained energy and cardiovascular health.',
      totalCalories: 610,
      proteinGrams: 42,
      carbsGrams: 52,
      fatGrams: 24,
      fiberGrams: 10.5,
      sugarGrams: 5.2,
      saturatedFatGrams: 3.8,
      sodiumMg: 390,
      cholesterolMg: 85,
      glycemicLoadEstimate: 'Low',
      satietyRating: 'High Satiety',
      advantages: [
        {
          title: 'High Bioavailable Protein & Complete Amino Profile',
          detail:
            'Provides 42g of complete protein (27.5% of total calories) from wild salmon and quinoa, supplying 3.4g of leucine to trigger muscle protein synthesis and preserve lean tissue.',
          impactLevel: 'High Benefit',
        },
        {
          title: 'Anti-Inflammatory Marine Omega-3 (EPA & DHA)',
          detail:
            'Wild salmon fillet delivers approximately 2.3g of long-chain EPA and DHA fatty acids, supporting endothelial function, triglyceride reduction, and cognitive health.',
          impactLevel: 'High Benefit',
        },
        {
          title: 'Slow-Release Glycemic Control & 10.5g Dietary Fiber',
          detail:
            'Combining quinoa, sweet potato, broccoli, and monounsaturated avocado fats blunts postprandial glucose spikes and feeds beneficial gut microbiota.',
          impactLevel: 'High Benefit',
        },
        {
          title: 'Optimal Sodium-to-Potassium Ratio',
          detail:
            'Contains only 390mg sodium paired with over 1,150mg potassium from avocado, sweet potato, and salmon, aiding healthy blood pressure regulation.',
          impactLevel: 'Moderate Benefit',
        },
      ],
      disadvantages: [
        {
          title: 'Moderate Caloric Density from Healthy Fats',
          detail:
            'At 610 kcal per bowl, the combination of oily fish and avocado contributes 216 kcal from fat alone; portion control on avocado is helpful during strict caloric deficits.',
          riskLevel: 'Minor Note',
        },
        {
          title: 'Purine & Trace Heavy Metal Consideration',
          detail:
            'While wild salmon is among the lowest-mercury fish, individuals managing gout or strict purine restrictions should monitor daily oily fish intake.',
          riskLevel: 'Minor Note',
        },
      ],
      ingredientsBreakdown: [
        {
          name: 'Grilled Wild Salmon Fillet',
          estimatedWeightGrams: 155,
          calories: 282,
          proteinGrams: 34.5,
          carbsGrams: 0,
          fatGrams: 15.2,
          qualityVerdict: 'Nutrient-Dense',
          note: 'Primary source of complete protein, Vitamin D, B12, and EPA/DHA.',
        },
        {
          name: 'Steamed Tri-Color Quinoa',
          estimatedWeightGrams: 115,
          calories: 138,
          proteinGrams: 5.1,
          carbsGrams: 24.5,
          fatGrams: 2.2,
          qualityVerdict: 'Nutrient-Dense',
          note: 'Complete plant protein grain rich in magnesium and iron.',
        },
        {
          name: 'Roasted Sweet Potato Cubes',
          estimatedWeightGrams: 80,
          calories: 78,
          proteinGrams: 1.4,
          carbsGrams: 18.2,
          fatGrams: 0.2,
          qualityVerdict: 'Nutrient-Dense',
          note: 'Rich in beta-carotene (Vitamin A precursor) and complex starch.',
        },
        {
          name: 'Sliced Hass Avocado',
          estimatedWeightGrams: 45,
          calories: 72,
          proteinGrams: 0.9,
          carbsGrams: 3.8,
          fatGrams: 6.6,
          qualityVerdict: 'Nutrient-Dense',
          note: 'Monounsaturated oleic acid that enhances fat-soluble vitamin absorption.',
        },
        {
          name: 'Steamed Broccoli Florets',
          estimatedWeightGrams: 50,
          calories: 40,
          proteinGrams: 0.1,
          carbsGrams: 5.5,
          fatGrams: 0,
          qualityVerdict: 'Nutrient-Dense',
          note: 'Provides sulforaphane, Vitamin C, Vitamin K1, and insoluble fiber.',
        },
      ],
      micronutrients: [
        {
          name: 'Omega-3 (EPA + DHA)',
          amount: '2,350 mg',
          dailyValuePercent: 147,
          role: 'Cardiovascular & neuro-inflammatory protection',
        },
        {
          name: 'Vitamin B12',
          amount: '4.9 mcg',
          dailyValuePercent: 204,
          role: 'Red blood cell synthesis & neurological function',
        },
        {
          name: 'Vitamin D3',
          amount: '14.2 mcg',
          dailyValuePercent: 71,
          role: 'Bone mineralization & immune modulation',
        },
        {
          name: 'Potassium',
          amount: '1,180 mg',
          dailyValuePercent: 25,
          role: 'Electrolyte balance & vascular tone',
        },
        {
          name: 'Selenium',
          amount: '58 mcg',
          dailyValuePercent: 105,
          role: 'Thyroid hormone metabolism & antioxidant defense',
        },
      ],
      healthierSwapTip:
        'For an aggressive fat-loss phase, reduce quinoa by 40g and double the steamed broccoli florets to save 65 kcal while maintaining 40g+ of protein.',
      bestTimeToConsume: 'Post-Workout Meal / Lunch or Dinner',
    },
  },
  {
    id: 'double-bacon-cheeseburger',
    label: 'Double Bacon Cheeseburger & Fries',
    shortTag: 'High Calorie · High Protein · High Sodium',
    imageUrl: '/src/assets/images/sample_bacon_cheeseburger_meal_1793796048114.jpg',
    promptHint:
      'Double beef smash burger with melted cheddar cheese, crispy bacon strips, caramelized onions on a brioche bun with a side of salted french fries',
    precomputedAnalysis: {
      id: 'sample-double-bacon-cheeseburger',
      scannedAt: '2026-11-04T08:20:00Z',
      imageUrl: '/src/assets/images/sample_bacon_cheeseburger_meal_1793796048114.jpg',
      dietaryGoalUsed: 'Balanced Health',
      foodName: 'Double Bacon Cheddar Smash Burger & Salted Fries',
      category: 'Diner / Fast-Casual Meal',
      servingSizeEstimate: '1 double burger + side fries (495g)',
      verdict: 'Bad',
      healthScore: 29,
      verdictSummary:
        'While this meal packs a substantial 54g of complete animal protein, it carries an excessive 1,190 kcal energy load, 26g of saturated fat (130% of daily limit), and 1,940mg of sodium. Deep-fried potatoes and cured bacon significantly elevate cardiovascular and metabolic stress.',
      totalCalories: 1190,
      proteinGrams: 54,
      carbsGrams: 92,
      fatGrams: 67,
      fiberGrams: 5.5,
      sugarGrams: 11,
      saturatedFatGrams: 26,
      sodiumMg: 1940,
      cholesterolMg: 175,
      glycemicLoadEstimate: 'High',
      satietyRating: 'Moderate Satiety',
      advantages: [
        {
          title: 'High Total Protein Output (54g Complete Protein)',
          detail:
            'Two seared beef patties and cheddar provide 54g of complete protein rich in creatine, carnosine, and heme iron, which supports muscle repair.',
          impactLevel: 'High Benefit',
        },
        {
          title: 'Rich in Heme Iron, Zinc & Vitamin B12',
          detail:
            'Red beef supplies highly absorbable heme iron and bioavailable zinc needed for oxygen transport and testosterone/immune support.',
          impactLevel: 'Moderate Benefit',
        },
      ],
      disadvantages: [
        {
          title: 'Excessive Caloric Load (1,190 kcal in One Sitting)',
          detail:
            'Consumes nearly 60% of a standard 2,000 kcal daily energy budget in a single meal, making unintended fat gain highly likely if eaten frequently.',
          riskLevel: 'High Risk',
        },
        {
          title: 'Saturated Fat Overload (26g / 130% DV)',
          detail:
            'Combining fatty ground chuck, two slices of cheddar, and bacon drives saturated fat far above clinical guidelines, raising LDL-C and ApoB particles.',
          riskLevel: 'High Risk',
        },
        {
          title: 'Hyper-Sodium & Processed Nitrates (1,940mg Sodium)',
          detail:
            'Delivers 84% of the recommended daily sodium cap plus nitrosamines from cured bacon, contributing to water retention and elevated blood pressure.',
          riskLevel: 'High Risk',
        },
        {
          title: 'Refined Acrolein/Acrylamide from Deep-Fried Fries',
          detail:
            'Deep-fried french fries absorb oxidized seed oils and form acrylamides under high-heat frying while offering low micronutrient density per calorie.',
          riskLevel: 'Moderate Caution',
        },
      ],
      ingredientsBreakdown: [
        {
          name: 'Double Seared Beef Smash Patties (80/20)',
          estimatedWeightGrams: 170,
          calories: 432,
          proteinGrams: 38.0,
          carbsGrams: 0,
          fatGrams: 30.0,
          qualityVerdict: 'Balanced',
          note: 'High complete protein, iron, and zinc, but high in saturated fat.',
        },
        {
          name: 'Salted Deep-Fried French Fries',
          estimatedWeightGrams: 145,
          calories: 415,
          proteinGrams: 4.8,
          carbsGrams: 52.0,
          fatGrams: 20.5,
          qualityVerdict: 'Calorie-Dense / Limit',
          note: 'High glycemic starch cooked in oil; adds 415 kcal with minimal protein.',
        },
        {
          name: 'Toasted Buttered Brioche Bun',
          estimatedWeightGrams: 85,
          calories: 210,
          proteinGrams: 6.0,
          carbsGrams: 37.5,
          fatGrams: 3.8,
          qualityVerdict: 'Calorie-Dense / Limit',
          note: 'Refined wheat flour and butter rapidly elevate blood glucose.',
        },
        {
          name: 'Melted Sharp Cheddar Cheese (2 Slices)',
          estimatedWeightGrams: 40,
          calories: 80,
          proteinGrams: 3.2,
          carbsGrams: 1.0,
          fatGrams: 7.2,
          qualityVerdict: 'Balanced',
          note: 'Provides calcium and protein alongside saturated dairy fat.',
        },
        {
          name: 'Crispy Cured Bacon Strips & Burger Sauce',
          estimatedWeightGrams: 55,
          calories: 53,
          proteinGrams: 2.0,
          carbsGrams: 1.5,
          fatGrams: 5.5,
          qualityVerdict: 'Calorie-Dense / Limit',
          note: 'High sodium, cured nitrates, and emulsified oil calories.',
        },
      ],
      micronutrients: [
        {
          name: 'Vitamin B12',
          amount: '4.6 mcg',
          dailyValuePercent: 192,
          role: 'Nervous system & erythrocyte synthesis',
        },
        {
          name: 'Zinc',
          amount: '9.4 mg',
          dailyValuePercent: 85,
          role: 'Immune signaling & enzymatic repair',
        },
        {
          name: 'Iron (Heme)',
          amount: '5.2 mg',
          dailyValuePercent: 29,
          role: 'Hemoglobin oxygen transport',
        },
        {
          name: 'Calcium',
          amount: '285 mg',
          dailyValuePercent: 22,
          role: 'Skeletal integrity & muscle contraction',
        },
        {
          name: 'Potassium',
          amount: '820 mg',
          dailyValuePercent: 17,
          role: 'Fluid balance (offset by high sodium)',
        },
      ],
      healthierSwapTip:
        'Skip the french fries (-415 kcal) and bacon (-53 kcal), or swap to a single patty on a lettuce wrap/whole-grain bun with a side salad to keep 45g+ protein at under 650 kcal.',
      bestTimeToConsume: 'Occasional Post-Heavy-Training Refeed Only',
    },
  },
  {
    id: 'berry-acai-oat-bowl',
    label: 'Acai Berry, Chia & Honey Granola Bowl',
    shortTag: 'Antioxidant-Rich · Moderate Protein',
    imageUrl: '/src/assets/images/sample_berry_acai_oat_bowl_1793796047943.jpg',
    promptHint:
      'Acai and Greek yogurt smoothie bowl topped with fresh strawberries, blueberries, toasted coconut flakes, chia seeds, and honey oat granola',
    precomputedAnalysis: {
      id: 'sample-berry-acai-oat-bowl',
      scannedAt: '2026-11-04T08:25:00Z',
      imageUrl: '/src/assets/images/sample_berry_acai_oat_bowl_1793796047943.jpg',
      dietaryGoalUsed: 'Balanced Health',
      foodName: 'Acai Greek Yogurt Bowl with Berries, Chia & Granola',
      category: 'Breakfast & Recovery Bowl',
      servingSizeEstimate: '1 bowl (390g)',
      verdict: 'Moderate',
      healthScore: 76,
      verdictSummary:
        'Rich in anthocyanin antioxidants, prebiotic fiber (11.5g), and heart-healthy alpha-linolenic omega-3s from chia seeds. Rated Moderate rather than Good because honey granola and fruit purees push total sugars to 29g while protein sits at a modest 18g.',
      totalCalories: 515,
      proteinGrams: 18,
      carbsGrams: 71,
      fatGrams: 17.5,
      fiberGrams: 11.5,
      sugarGrams: 29,
      saturatedFatGrams: 6.2,
      sodiumMg: 125,
      cholesterolMg: 15,
      glycemicLoadEstimate: 'Medium',
      satietyRating: 'Moderate Satiety',
      advantages: [
        {
          title: 'Exceptionally High Polyphenol & Anthocyanin Density',
          detail:
            'Acai puree, wild blueberries, and strawberries deliver concentrated anthocyanins that neutralize oxidative stress and improve vascular elasticity.',
          impactLevel: 'High Benefit',
        },
        {
          title: '11.5g Soluble & Insoluble Prebiotic Fiber',
          detail:
            'Chia mucilage, oat beta-glucans, and berry skins provide 41% of daily fiber needs, supporting short-chain fatty acid production in the gut.',
          impactLevel: 'High Benefit',
        },
        {
          title: 'Very Low Sodium & Probiotic Dairy Base',
          detail:
            'With only 125mg sodium and live cultures from strained Greek yogurt, this meal supports digestive balance and low vascular pressure.',
          impactLevel: 'Moderate Benefit',
        },
      ],
      disadvantages: [
        {
          title: 'Elevated Sugar Content (29g Total Sugars)',
          detail:
            'Honey-coated granola clusters combined with blended fruit puree create a 29g sugar load that can trigger a mid-morning energy dip if eaten alone.',
          riskLevel: 'Moderate Caution',
        },
        {
          title: 'Modest Protein-to-Calorie Ratio (18g per 515 kcal)',
          detail:
            'Protein accounts for only 14% of total calories; adding a scoop of whey or collagen protein is recommended to hit the 30g+ breakfast threshold.',
          riskLevel: 'Moderate Caution',
        },
        {
          title: 'Saturated Plant Fats from Coconut Flakes',
          detail:
            'Toasted coconut chips contribute 4.5g of saturated lauric/myristic fatty acids and add caloric density quickly.',
          riskLevel: 'Minor Note',
        },
      ],
      ingredientsBreakdown: [
        {
          name: 'Unsweetened Acai & Strained Greek Yogurt Base',
          estimatedWeightGrams: 210,
          calories: 195,
          proteinGrams: 12.5,
          carbsGrams: 22.0,
          fatGrams: 6.0,
          qualityVerdict: 'Nutrient-Dense',
          note: 'Provides probiotics, casein/whey protein, and acai polyphenols.',
        },
        {
          name: 'Crunchy Honey Oat Granola Clusters',
          estimatedWeightGrams: 55,
          calories: 210,
          proteinGrams: 3.5,
          carbsGrams: 36.0,
          fatGrams: 5.2,
          qualityVerdict: 'Calorie-Dense / Limit',
          note: 'Adds whole-grain oats but contributes most of the added sugar and calories.',
        },
        {
          name: 'Fresh Strawberries & Blueberries',
          estimatedWeightGrams: 95,
          calories: 44,
          proteinGrams: 0.7,
          carbsGrams: 10.5,
          fatGrams: 0.2,
          qualityVerdict: 'Nutrient-Dense',
          note: 'High Vitamin C, manganese, and low-calorie volume.',
        },
        {
          name: 'Whole Chia Seeds',
          estimatedWeightGrams: 15,
          calories: 34,
          proteinGrams: 1.0,
          carbsGrams: 1.5,
          fatGrams: 2.8,
          qualityVerdict: 'Nutrient-Dense',
          note: 'Rich in plant ALA Omega-3s and soluble gel-forming fiber.',
        },
        {
          name: 'Toasted Unsweetened Coconut Flakes',
          estimatedWeightGrams: 15,
          calories: 32,
          proteinGrams: 0.3,
          carbsGrams: 1.0,
          fatGrams: 3.3,
          qualityVerdict: 'Balanced',
          note: 'Provides medium-chain triglycerides (MCTs) and texture.',
        },
      ],
      micronutrients: [
        {
          name: 'Vitamin C',
          amount: '64 mg',
          dailyValuePercent: 71,
          role: 'Collagen synthesis & immune antioxidant',
        },
        {
          name: 'Manganese',
          amount: '1.8 mg',
          dailyValuePercent: 78,
          role: 'Antioxidant enzyme (SOD) cofactor',
        },
        {
          name: 'Plant Omega-3 (ALA)',
          amount: '2,400 mg',
          dailyValuePercent: 150,
          role: 'Cell membrane integrity',
        },
        {
          name: 'Calcium',
          amount: '260 mg',
          dailyValuePercent: 20,
          role: 'Bone density & neuromuscular signaling',
        },
        {
          name: 'Magnesium',
          amount: '92 mg',
          dailyValuePercent: 22,
          role: 'ATP energy metabolism & muscle relaxation',
        },
      ],
      healthierSwapTip:
        'Halve the honey granola (-105 kcal, -11g sugar) and stir 20g of unflavored whey or pea protein isolate into the acai-yogurt base to boost total protein from 18g to 34g.',
      bestTimeToConsume: 'Active Morning Breakfast or Pre-Endurance Session',
    },
  },
];
