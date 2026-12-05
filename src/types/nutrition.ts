export type VerdictType = 'Good' | 'Moderate' | 'Bad';

export type DietaryGoal =
  | 'Balanced Health'
  | 'Muscle Gain (High Protein)'
  | 'Fat Loss (Calorie Deficit)'
  | 'Glycemic Control (Low Sugar)';

export interface NutritionAdvantage {
  title: string;
  detail: string;
  impactLevel: 'High Benefit' | 'Moderate Benefit' | string;
}

export interface NutritionDisadvantage {
  title: string;
  detail: string;
  riskLevel: 'High Risk' | 'Moderate Caution' | 'Minor Note' | string;
}

export interface IngredientComponent {
  name: string;
  estimatedWeightGrams: number;
  calories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  qualityVerdict: 'Nutrient-Dense' | 'Balanced' | 'Calorie-Dense / Limit' | string;
  note: string;
}

export interface MicronutrientItem {
  name: string;
  amount: string;
  dailyValuePercent: number;
  role: string;
}

export interface FoodAnalysisResult {
  id: string;
  scannedAt: string;
  imageUrl?: string;
  dietaryGoalUsed: DietaryGoal;
  foodName: string;
  category: string;
  servingSizeEstimate: string;
  verdict: VerdictType;
  healthScore: number;
  verdictSummary: string;
  totalCalories: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  fiberGrams: number;
  sugarGrams: number;
  saturatedFatGrams: number;
  sodiumMg: number;
  cholesterolMg: number;
  glycemicLoadEstimate: 'Low' | 'Medium' | 'High' | string;
  satietyRating: string;
  advantages: NutritionAdvantage[];
  disadvantages: NutritionDisadvantage[];
  ingredientsBreakdown: IngredientComponent[];
  micronutrients: MicronutrientItem[];
  healthierSwapTip: string;
  bestTimeToConsume: string;
}

export interface LoggedMealEntry {
  logId: string;
  loggedAt: string;
  portionMultiplier: number;
  analysis: FoodAnalysisResult;
  effectiveCalories: number;
  effectiveProtein: number;
  effectiveCarbs: number;
  effectiveFat: number;
}
