import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  Camera,
  Upload,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Plus,
  Trash2,
  RefreshCw,
  SlidersHorizontal,
  ArrowUpRight,
  Utensils,
  X,
  Download,
} from 'lucide-react';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  DietaryGoal,
  FoodAnalysisResult,
  LoggedMealEntry,
  VerdictType,
} from './types/nutrition';
import { SAMPLE_MEAL_PRESETS, SampleMealPreset } from './data/sampleMeals';
import {
  fileToCompressedBase64,
  imageUrlToCompressedBase64,
} from './utils/imageCompression';

const DIETARY_GOALS: DietaryGoal[] = [
  'Balanced Health',
  'Muscle Gain (High Protein)',
  'Fat Loss (Calorie Deficit)',
  'Glycemic Control (Low Sugar)',
];

const PORTION_MULTIPLIERS = [0.5, 0.75, 1, 1.25, 1.5, 2];

const STORAGE_KEY_LEDGER = 'nutrilens_daily_ledger_v1';
const STORAGE_KEY_TARGETS = 'nutrilens_daily_targets_v1';

export default function App() {
  // Current active analysis
  const [activeAnalysis, setActiveAnalysis] = useState<FoodAnalysisResult>(
    SAMPLE_MEAL_PRESETS[0].precomputedAnalysis
  );
  const [selectedGoal, setSelectedGoal] = useState<DietaryGoal>('Balanced Health');
  const [portionMultiplier, setPortionMultiplier] = useState<number>(1);
  const [excludedIngredients, setExcludedIngredients] = useState<Record<number, boolean>>({});

  // Scanner inputs
  const [foodQueryInput, setFoodQueryInput] = useState<string>('');
  const [uploadedPreviewUrl, setUploadedPreviewUrl] = useState<string | undefined>(
    SAMPLE_MEAL_PRESETS[0].imageUrl
  );
  const [pendingBase64, setPendingBase64] = useState<{
    base64: string;
    mimeType: string;
  } | null>(null);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [imageLoadFailed, setImageLoadFailed] = useState<Record<string, boolean>>({});

  // Camera capture state
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [showInstallModal, setShowInstallModal] = useState<boolean>(false);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Ingredient filter inside the breakdown table
  const [ingredientSearch, setIngredientSearch] = useState<string>('');
  const [ingredientQualityFilter, setIngredientQualityFilter] = useState<string>('All');

  // Daily Nutrition Ledger
  const [dailyLedger, setDailyLedger] = useState<LoggedMealEntry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_LEDGER);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return [
      {
        logId: 'initial-log-1',
        loggedAt: '08:30 AM',
        portionMultiplier: 1,
        analysis: SAMPLE_MEAL_PRESETS[0].precomputedAnalysis,
        effectiveCalories: 610,
        effectiveProtein: 42,
        effectiveCarbs: 52,
        effectiveFat: 24,
      },
    ];
  });

  const [dailyTargets, setDailyTargets] = useState<{
    calories: number;
    protein: number;
  }>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_TARGETS);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return { calories: 2200, protein: 150 };
  });

  const [isEditingTargets, setIsEditingTargets] = useState<boolean>(false);
  const [logSuccessBanner, setLogSuccessBanner] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LEDGER, JSON.stringify(dailyLedger));
    } catch {
      // ignore
    }
  }, [dailyLedger]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_TARGETS, JSON.stringify(dailyTargets));
    } catch {
      // ignore
    }
  }, [dailyTargets]);

  // Reset excluded ingredients whenever activeAnalysis changes
  useEffect(() => {
    setExcludedIngredients({});
    setPortionMultiplier(1);
  }, [activeAnalysis.id]);

  // Cleanup camera stream on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  // Calculate effective nutrition after portion multiplier and ingredient toggles
  const effectiveMetrics = useMemo(() => {
    const hasExclusions = Object.values(excludedIngredients).some(Boolean);
    let baseCals = activeAnalysis.totalCalories;
    let baseProtein = activeAnalysis.proteinGrams;
    let baseCarbs = activeAnalysis.carbsGrams;
    let baseFat = activeAnalysis.fatGrams;

    if (hasExclusions && activeAnalysis.ingredientsBreakdown.length > 0) {
      let excludedCals = 0;
      let excludedProt = 0;
      let excludedCarb = 0;
      let excludedFatVal = 0;

      activeAnalysis.ingredientsBreakdown.forEach((item, idx) => {
        if (excludedIngredients[idx]) {
          excludedCals += item.calories;
          excludedProt += item.proteinGrams;
          excludedCarb += item.carbsGrams;
          excludedFatVal += item.fatGrams;
        }
      });

      baseCals = Math.max(0, baseCals - excludedCals);
      baseProtein = Math.max(0, Number((baseProtein - excludedProt).toFixed(1)));
      baseCarbs = Math.max(0, Number((baseCarbs - excludedCarb).toFixed(1)));
      baseFat = Math.max(0, Number((baseFat - excludedFatVal).toFixed(1)));
    }

    const calories = Math.round(baseCals * portionMultiplier);
    const protein = Number((baseProtein * portionMultiplier).toFixed(1));
    const carbs = Number((baseCarbs * portionMultiplier).toFixed(1));
    const fat = Number((baseFat * portionMultiplier).toFixed(1));
    const fiber = Number((activeAnalysis.fiberGrams * portionMultiplier).toFixed(1));
    const sugar = Number((activeAnalysis.sugarGrams * portionMultiplier).toFixed(1));
    const satFat = Number((activeAnalysis.saturatedFatGrams * portionMultiplier).toFixed(1));
    const sodium = Math.round(activeAnalysis.sodiumMg * portionMultiplier);
    const cholesterol = Math.round(activeAnalysis.cholesterolMg * portionMultiplier);

    const proteinCalories = protein * 4;
    const carbCalories = carbs * 4;
    const fatCalories = fat * 9;
    const macroCalSum = Math.max(1, proteinCalories + carbCalories + fatCalories);

    const proteinPct = Math.round((proteinCalories / macroCalSum) * 100);
    const carbsPct = Math.round((carbCalories / macroCalSum) * 100);
    const fatPct = Math.max(0, 100 - proteinPct - carbsPct);
    const proteinPer100Kcal =
      calories > 0 ? ((protein / calories) * 100).toFixed(1) : '0.0';

    return {
      calories,
      protein,
      carbs,
      fat,
      fiber,
      sugar,
      satFat,
      sodium,
      cholesterol,
      proteinPct,
      carbsPct,
      fatPct,
      proteinPer100Kcal,
      hasExclusions,
    };
  }, [activeAnalysis, excludedIngredients, portionMultiplier]);

  // Filtered ingredients for the breakdown table
  const filteredIngredients = useMemo(() => {
    return activeAnalysis.ingredientsBreakdown
      .map((item, originalIndex) => ({ ...item, originalIndex }))
      .filter((item) => {
        const matchesSearch =
          !ingredientSearch.trim() ||
          item.name.toLowerCase().includes(ingredientSearch.toLowerCase()) ||
          item.note.toLowerCase().includes(ingredientSearch.toLowerCase());
        const matchesQuality =
          ingredientQualityFilter === 'All' ||
          item.qualityVerdict === ingredientQualityFilter;
        return matchesSearch && matchesQuality;
      });
  }, [activeAnalysis.ingredientsBreakdown, ingredientSearch, ingredientQualityFilter]);

  // Daily ledger totals
  const dailyTotals = useMemo(() => {
    return dailyLedger.reduce(
      (acc, entry) => ({
        calories: acc.calories + entry.effectiveCalories,
        protein: Number((acc.protein + entry.effectiveProtein).toFixed(1)),
        carbs: Number((acc.carbs + entry.effectiveCarbs).toFixed(1)),
        fat: Number((acc.fat + entry.effectiveFat).toFixed(1)),
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [dailyLedger]);

  // Handlers
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError(null);
    try {
      const compressed = await fileToCompressedBase64(file);
      setUploadedPreviewUrl(compressed.dataUrl);
      setPendingBase64({ base64: compressed.base64, mimeType: compressed.mimeType });
      await executeGeminiScan({
        imageBase64: compressed.base64,
        mimeType: compressed.mimeType,
        foodDescription: foodQueryInput,
        previewUrl: compressed.dataUrl,
      });
    } catch (err: unknown) {
      setScanError(
        err instanceof Error ? err.message : 'Could not process the selected photo.'
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const openCamera = async () => {
    setCameraError(null);
    setIsCameraOpen(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError(
        'Camera access is unavailable in this browser frame. You can upload a food photo or scan any sample meal directly.'
      );
    }
  };

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
    setCameraError(null);
  };

  const captureFromCamera = async () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 800;
    canvas.height = video.videoHeight || 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const base64 = dataUrl.split(',')[1];
    closeCamera();
    setUploadedPreviewUrl(dataUrl);
    setPendingBase64({ base64, mimeType: 'image/jpeg' });
    await executeGeminiScan({
      imageBase64: base64,
      mimeType: 'image/jpeg',
      foodDescription: foodQueryInput,
      previewUrl: dataUrl,
    });
  };

  const executeGeminiScan = async ({
    imageBase64,
    mimeType,
    foodDescription,
    previewUrl,
  }: {
    imageBase64?: string;
    mimeType?: string;
    foodDescription?: string;
    previewUrl?: string;
  }) => {
    setIsScanning(true);
    setScanError(null);
    try {
      const response = await fetch('/api/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          foodDescription,
          dietaryGoal: selectedGoal,
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.analysis) {
        throw new Error(
          data.error || 'Unable to complete nutritional analysis. Please try again.'
        );
      }

      const result: FoodAnalysisResult = {
        ...data.analysis,
        id: `scan-${Date.now()}`,
        scannedAt: new Date().toISOString(),
        imageUrl: previewUrl ?? uploadedPreviewUrl,
        dietaryGoalUsed: selectedGoal,
      };
      setActiveAnalysis(result);
    } catch (err: unknown) {
      setScanError(
        err instanceof Error
          ? err.message
          : 'An unexpected error occurred during nutritional scanning.'
      );
    } finally {
      setIsScanning(false);
    }
  };

  const handleTextOrCurrentImageScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodQueryInput.trim() && !pendingBase64) {
      setScanError('Enter a food name/description or upload a food photo to scan.');
      return;
    }
    await executeGeminiScan({
      imageBase64: pendingBase64?.base64,
      mimeType: pendingBase64?.mimeType,
      foodDescription: foodQueryInput,
      previewUrl: pendingBase64 ? uploadedPreviewUrl : undefined,
    });
  };

  const handleSelectSamplePreset = (preset: SampleMealPreset, runLiveAi = false) => {
    setScanError(null);
    setUploadedPreviewUrl(preset.imageUrl);
    setFoodQueryInput(preset.promptHint);
    if (!runLiveAi) {
      setActiveAnalysis({
        ...preset.precomputedAnalysis,
        dietaryGoalUsed: selectedGoal,
      });
      setPendingBase64(null);
    } else {
      imageUrlToCompressedBase64(preset.imageUrl)
        .then((compressed) => {
          setPendingBase64({
            base64: compressed.base64,
            mimeType: compressed.mimeType,
          });
          return executeGeminiScan({
            imageBase64: compressed.base64,
            mimeType: compressed.mimeType,
            foodDescription: preset.promptHint,
            previewUrl: preset.imageUrl,
          });
        })
        .catch(() => {
          executeGeminiScan({
            foodDescription: preset.promptHint,
            previewUrl: preset.imageUrl,
          });
        });
    }
  };

  const handleLogCurrentMeal = () => {
    const now = new Date();
    const formattedTime = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const newEntry: LoggedMealEntry = {
      logId: `log-${Date.now()}`,
      loggedAt: formattedTime,
      portionMultiplier,
      analysis: activeAnalysis,
      effectiveCalories: effectiveMetrics.calories,
      effectiveProtein: effectiveMetrics.protein,
      effectiveCarbs: effectiveMetrics.carbs,
      effectiveFat: effectiveMetrics.fat,
    };
    setDailyLedger((prev) => [newEntry, ...prev]);
    setLogSuccessBanner(
      `Logged ${activeAnalysis.foodName} (${effectiveMetrics.calories} kcal · ${effectiveMetrics.protein}g protein)`
    );
    setTimeout(() => setLogSuccessBanner(null), 4000);
  };

  const handleRemoveLedgerEntry = (logId: string) => {
    setDailyLedger((prev) => prev.filter((item) => item.logId !== logId));
  };

  const toggleIngredientExclusion = (idx: number) => {
    setExcludedIngredients((prev) => ({
      ...prev,
      [idx]: !prev[idx],
    }));
  };

  const getVerdictStyle = (verdict: VerdictType) => {
    if (verdict === 'Good') {
      return {
        text: 'text-emerald-700',
        bg: 'bg-emerald-50/70',
        border: 'border-emerald-200',
        Icon: CheckCircle2,
        label: 'Good Nutritional Choice',
      };
    }
    if (verdict === 'Moderate') {
      return {
        text: 'text-amber-700',
        bg: 'bg-amber-50/70',
        border: 'border-amber-200',
        Icon: AlertTriangle,
        label: 'Moderate · Consume Mindfully',
      };
    }
    return {
      text: 'text-rose-700',
      bg: 'bg-rose-50/70',
      border: 'border-rose-200',
      Icon: XCircle,
      label: 'Bad · High Nutritional Risk',
    };
  };

  const verdictVisual = getVerdictStyle(activeAnalysis.verdict);
  const VerdictIcon = verdictVisual.Icon;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: Strict 1-row, 3-zone header separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-6 py-3.5">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#scanner-workspace"
            className="text-lg font-bold tracking-tight text-slate-900 font-display whitespace-nowrap shrink-0"
          >
            NutriLens
          </a>

          {/* Zone 2: 4 concise single-line text navigation links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#scanner-workspace"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Food Scanner
            </a>
            <a
              href="#verdict-macros"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Verdict & Macros
            </a>
            <a
              href="#advantages-disadvantages"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Pros & Cons
            </a>
            <a
              href="#ingredients-breakdown"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Ingredient Ledger
            </a>
            <a
              href="#daily-tracker"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Daily Intake
            </a>
          </nav>

          {/* Zone 3: 1 primary action button */}
          <div className="flex items-center shrink-0">
            {!isInstalled ? (
              <button
                type="button"
                onClick={async () => {
                  if (isInstallable) {
                    const installed = await install();
                    if (!installed) setShowInstallModal(true);
                  } else {
                    setShowInstallModal(true);
                  }
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install PC App</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 rounded-lg hover:bg-emerald-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Upload Food Photo
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main 1360px Workspace Container */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto px-4 sm:px-6 py-8 space-y-10">
        {/* Section 1: Scanner Workspace & Instant Dish Selector */}
        <section id="scanner-workspace" className="space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span>Clinical Vision Nutrition Engine</span>
                <span aria-hidden="true">·</span>
                <span>Calories & Protein Inspector</span>
                <span aria-hidden="true">·</span>
                <span>Good / Bad Health Verdict</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 font-display text-balance">
                Scan Any Meal for Complete Nutritional Value, Pros & Cons
              </h1>
            </div>

            {/* Interactive Dietary Goal Segmented Control */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-500">
                Evaluation Lens (Adapts Good/Bad Verdict & Advice)
              </span>
              <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/75 rounded-lg">
                {DIETARY_GOALS.map((goal) => (
                  <button
                    key={goal}
                    type="button"
                    onClick={() => setSelectedGoal(goal)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      selectedGoal === goal
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {goal}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Scanner Input Bar + Photo / Camera Dropzone */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left 7 Cols: Multimodal Scanner Controls */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-900">
                    1. Capture, Upload, or Describe Your Food
                  </h2>
                  <span className="text-xs text-slate-500">
                    Supports plated meals, packaged snacks & nutrition labels
                  </span>
                </div>

                {/* Action buttons row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isScanning}
                    className="flex items-center justify-center gap-2.5 px-4 py-3 text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200/80 border border-slate-300/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="w-4 h-4 text-emerald-700" />
                    <span>Choose or Drop Food Photo</span>
                  </button>

                  <button
                    type="button"
                    onClick={openCamera}
                    disabled={isScanning}
                    className="flex items-center justify-center gap-2.5 px-4 py-3 text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200/80 border border-slate-300/80 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                  >
                    <Camera className="w-4 h-4 text-emerald-700" />
                    <span>Use Live Camera Scanner</span>
                  </button>
                </div>

                {/* Live Camera Drawer if active */}
                {isCameraOpen && (
                  <div className="border border-slate-200 rounded-lg p-4 bg-slate-900 text-white space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-300">
                        Live Camera Viewfinder — Frame your plate or food item
                      </span>
                      <button
                        type="button"
                        onClick={closeCamera}
                        className="p-1 text-slate-400 hover:text-white cursor-pointer"
                        aria-label="Close camera"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    {cameraError ? (
                      <div className="p-3 bg-rose-950/80 border border-rose-700 rounded text-xs text-rose-200">
                        {cameraError}
                      </div>
                    ) : (
                      <div className="relative aspect-video bg-black rounded overflow-hidden">
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={closeCamera}
                        className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                      {!cameraError && (
                        <button
                          type="button"
                          onClick={captureFromCamera}
                          className="px-4 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white rounded-md cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Capture & Scan Nutrition
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {/* Text Description / Custom Dish Search Form */}
                <form onSubmit={handleTextOrCurrentImageScan} className="space-y-2.5">
                  <label
                    htmlFor="food-description-input"
                    className="block text-xs font-medium text-slate-600"
                  >
                    Or type any meal, restaurant dish, or extra portion details (e.g., &ldquo;3 scrambled eggs with 2 slices sourdough toast and butter&rdquo;)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="food-description-input"
                        type="text"
                        value={foodQueryInput}
                        onChange={(e) => setFoodQueryInput(e.target.value)}
                        placeholder="Describe any dish or add notes to your photo..."
                        className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isScanning}
                      className="px-5 py-2.5 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isScanning ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Analyzing Food...</span>
                        </>
                      ) : (
                        <>
                          <span>Scan Nutrition</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {scanError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 flex items-center justify-between">
                    <span>{scanError}</span>
                    <button
                      type="button"
                      onClick={() => setScanError(null)}
                      className="text-rose-800 font-semibold underline ml-3 cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>

              {/* Sample Meal Presets Strip */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Instant Benchmark Meals (Click to inspect or run live Gemini Vision scan)
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {SAMPLE_MEAL_PRESETS.map((preset) => {
                    const isSelected = activeAnalysis.foodName === preset.precomputedAnalysis.foodName;
                    return (
                      <div
                        key={preset.id}
                        className={`border rounded-lg p-2.5 transition-colors flex flex-col justify-between gap-2 ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-50/30'
                            : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => handleSelectSamplePreset(preset, false)}
                          className="text-left group space-y-2 cursor-pointer"
                        >
                          <div className="aspect-4/3 w-full rounded overflow-hidden bg-slate-200 relative">
                            {!imageLoadFailed[preset.id] ? (
                              <img
                                src={preset.imageUrl}
                                alt={preset.label}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setImageLoadFailed((prev) => ({ ...prev, [preset.id]: true }))
                                }
                                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-150"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-500 text-xs p-2 text-center">
                                {preset.label}
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="text-xs font-semibold text-slate-900 line-clamp-1">
                              {preset.label}
                            </p>
                            <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                              {preset.precomputedAnalysis.totalCalories} kcal ·{' '}
                              {preset.precomputedAnalysis.proteinGrams}g protein ·{' '}
                              {preset.precomputedAnalysis.verdict}
                            </p>
                          </div>
                        </button>
                        <button
                          type="button"
                          disabled={isScanning}
                          onClick={() => handleSelectSamplePreset(preset, true)}
                          className="w-full py-1 px-2 text-[11px] font-medium text-emerald-800 hover:text-emerald-950 bg-emerald-100/70 hover:bg-emerald-200/70 rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50"
                        >
                          Re-Scan with Live AI
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Active Scanned Dish Preview & Quick Verdict Summary */}
            <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Active Scanned Specimen</span>
                  <span className="font-mono tabular-nums">
                    Serving: {activeAnalysis.servingSizeEstimate}
                  </span>
                </div>

                {/* Dish Visual */}
                <div className="aspect-4/3 w-full rounded-lg overflow-hidden bg-slate-100 border border-slate-200 relative">
                  {activeAnalysis.imageUrl && !imageLoadFailed[activeAnalysis.id] ? (
                    <img
                      src={activeAnalysis.imageUrl}
                      alt={activeAnalysis.foodName}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImageLoadFailed((prev) => ({ ...prev, [activeAnalysis.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200/70 p-6 text-center space-y-2">
                      <Utensils className="w-8 h-8 text-slate-400" />
                      <p className="text-sm font-semibold text-slate-700">
                        {activeAnalysis.foodName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {activeAnalysis.servingSizeEstimate}
                      </p>
                    </div>
                  )}

                  {isScanning && (
                    <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-xs flex flex-col items-center justify-center text-white p-6 text-center space-y-3">
                      <RefreshCw className="w-7 h-7 animate-spin text-emerald-400" />
                      <p className="text-sm font-semibold">
                        Inspecting food components, calories & protein...
                      </p>
                      <p className="text-xs text-slate-300">
                        Evaluating advantages, disadvantages, and macro ratios
                      </p>
                    </div>
                  )}
                </div>

                {/* Portion Size Multiplier & Log Button */}
                <div className="pt-1 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
                      <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" />
                      <span>Portion Multiplier (Scales All Calories & Protein)</span>
                    </span>
                    <span className="text-xs font-mono font-semibold text-slate-900 tabular-nums">
                      {portionMultiplier}x Serving
                    </span>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5 p-1 bg-slate-100 rounded-lg">
                    {PORTION_MULTIPLIERS.map((mult) => (
                      <button
                        key={mult}
                        type="button"
                        onClick={() => setPortionMultiplier(mult)}
                        className={`py-1.5 text-xs font-mono font-semibold rounded transition-colors cursor-pointer tabular-nums ${
                          portionMultiplier === mult
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {mult}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="text-xs text-slate-500">
                  <span>Optimal Window: </span>
                  <strong className="text-slate-800 font-medium">
                    {activeAnalysis.bestTimeToConsume}
                  </strong>
                </div>
                <button
                  type="button"
                  onClick={handleLogCurrentMeal}
                  className="px-4 py-2.5 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>
                    Log to Daily Intake ({effectiveMetrics.calories} kcal ·{' '}
                    {effectiveMetrics.protein}g P)
                  </span>
                </button>
              </div>

              {logSuccessBanner && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-800 font-medium text-center">
                  {logSuccessBanner}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 2: Overall Good / Bad Verdict, Total Calories, Protein Amount & Macronutrients */}
        <section id="verdict-macros" className="space-y-6">
          {/* Primary Clinical Verdict & Hero KPI Strip */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 pb-6 border-b border-slate-200">
              <div className="space-y-2 max-w-3xl">
                {/* Clean unboxed metadata row */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span>{activeAnalysis.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>Serving: {activeAnalysis.servingSizeEstimate}</span>
                  <span aria-hidden="true">·</span>
                  <span>Glycemic Load: {activeAnalysis.glycemicLoadEstimate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeAnalysis.satietyRating}</span>
                  {effectiveMetrics.hasExclusions && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-700 font-semibold">
                        Custom Ingredient Selection Active
                      </span>
                    </>
                  )}
                </div>

                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 font-display">
                  {activeAnalysis.foodName}
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                  {activeAnalysis.verdictSummary}
                </p>
              </div>

              {/* Explicit Good / Moderate / Bad Verdict Box */}
              <div
                className={`shrink-0 border ${verdictVisual.border} ${verdictVisual.bg} rounded-xl p-5 min-w-[250px] flex flex-col justify-between space-y-2`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-600">
                    Overall Nutritional Verdict
                  </span>
                  <span className="text-xs font-mono font-semibold text-slate-700 tabular-nums">
                    Score: {activeAnalysis.healthScore}/100
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <VerdictIcon className={`w-6 h-6 ${verdictVisual.text} shrink-0`} />
                  <div>
                    <div className={`text-xl font-bold font-display ${verdictVisual.text}`}>
                      {activeAnalysis.verdict.toUpperCase()}
                    </div>
                    <div className="text-xs text-slate-600">{verdictVisual.label}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* 4-Column Primary Calorie, Protein, Carbs, Fat Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Total Calories */}
              <div className="p-5 rounded-lg bg-slate-50 border border-slate-200/90 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium text-slate-700">Total Calories</span>
                  <span className="font-mono tabular-nums">
                    {Math.round((effectiveMetrics.calories / dailyTargets.calories) * 100)}% of
                    daily goal
                  </span>
                </div>
                <div className="text-3xl font-bold font-mono tabular-nums text-slate-900">
                  {effectiveMetrics.calories}{' '}
                  <span className="text-base font-normal text-slate-500">kcal</span>
                </div>
                <div className="text-xs text-slate-500">
                  Energy density across {portionMultiplier}x serving
                </div>
              </div>

              {/* Total Protein Amount */}
              <div className="p-5 rounded-lg bg-emerald-50/50 border border-emerald-200 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-emerald-800">
                  <span className="font-semibold">Total Protein Amount</span>
                  <span className="font-mono tabular-nums">
                    {effectiveMetrics.proteinPct}% of calories
                  </span>
                </div>
                <div className="text-3xl font-bold font-mono tabular-nums text-emerald-900">
                  {effectiveMetrics.protein}
                  <span className="text-base font-normal text-emerald-700">g</span>
                </div>
                <div className="text-xs text-emerald-800 font-mono tabular-nums">
                  {effectiveMetrics.proteinPer100Kcal}g protein per 100 kcal
                </div>
              </div>

              {/* Total Carbohydrates */}
              <div className="p-5 rounded-lg bg-slate-50 border border-slate-200/90 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium text-slate-700">Total Carbohydrates</span>
                  <span className="font-mono tabular-nums">
                    {effectiveMetrics.carbsPct}% of calories
                  </span>
                </div>
                <div className="text-3xl font-bold font-mono tabular-nums text-slate-900">
                  {effectiveMetrics.carbs}
                  <span className="text-base font-normal text-slate-500">g</span>
                </div>
                <div className="text-xs text-slate-500 font-mono tabular-nums">
                  Fiber: {effectiveMetrics.fiber}g · Sugar: {effectiveMetrics.sugar}g
                </div>
              </div>

              {/* Total Dietary Fat */}
              <div className="p-5 rounded-lg bg-slate-50 border border-slate-200/90 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium text-slate-700">Total Dietary Fat</span>
                  <span className="font-mono tabular-nums">
                    {effectiveMetrics.fatPct}% of calories
                  </span>
                </div>
                <div className="text-3xl font-bold font-mono tabular-nums text-slate-900">
                  {effectiveMetrics.fat}
                  <span className="text-base font-normal text-slate-500">g</span>
                </div>
                <div className="text-xs text-slate-500 font-mono tabular-nums">
                  Sat. Fat: {effectiveMetrics.satFat}g · Chol: {effectiveMetrics.cholesterol}mg
                </div>
              </div>
            </div>

            {/* Caloric Distribution Bar & Secondary Clinical Biomarkers */}
            <div className="pt-2 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-slate-600">
                  <span>Macronutrient Caloric Split</span>
                  <div className="flex items-center gap-4 font-mono tabular-nums">
                    <span className="text-emerald-700">
                      Protein: {effectiveMetrics.proteinPct}%
                    </span>
                    <span className="text-sky-700">Carbs: {effectiveMetrics.carbsPct}%</span>
                    <span className="text-amber-700">Fat: {effectiveMetrics.fatPct}%</span>
                  </div>
                </div>
                <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden flex">
                  <div
                    style={{ width: `${effectiveMetrics.proteinPct}%` }}
                    className="bg-emerald-600 h-full transition-all duration-200"
                    title={`Protein: ${effectiveMetrics.proteinPct}%`}
                  />
                  <div
                    style={{ width: `${effectiveMetrics.carbsPct}%` }}
                    className="bg-sky-600 h-full transition-all duration-200"
                    title={`Carbohydrates: ${effectiveMetrics.carbsPct}%`}
                  />
                  <div
                    style={{ width: `${effectiveMetrics.fatPct}%` }}
                    className="bg-amber-500 h-full transition-all duration-200"
                    title={`Fat: ${effectiveMetrics.fatPct}%`}
                  />
                </div>
              </div>

              {/* Secondary Clinical Thresholds Strip (Sodium, Fiber, Sugar, Saturated Fat) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-3 border-t border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block">Dietary Fiber</span>
                  <span className="font-mono font-semibold text-slate-900 tabular-nums">
                    {effectiveMetrics.fiber}g ({Math.round((effectiveMetrics.fiber / 28) * 100)}%
                    DV)
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Total Sugars</span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      effectiveMetrics.sugar > 22 ? 'text-rose-700' : 'text-slate-900'
                    }`}
                  >
                    {effectiveMetrics.sugar}g
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Saturated Fat</span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      effectiveMetrics.satFat > 12 ? 'text-rose-700' : 'text-slate-900'
                    }`}
                  >
                    {effectiveMetrics.satFat}g (
                    {Math.round((effectiveMetrics.satFat / 20) * 100)}% DV)
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Sodium Load</span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      effectiveMetrics.sodium > 900 ? 'text-rose-700' : 'text-slate-900'
                    }`}
                  >
                    {effectiveMetrics.sodium}mg (
                    {Math.round((effectiveMetrics.sodium / 2300) * 100)}% DV)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Advantages vs. Disadvantages Matrix */}
        <section id="advantages-disadvantages" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-slate-900 font-display">
                Nutritional Advantages & Disadvantages
              </h2>
              <p className="text-sm text-slate-600">
                Direct physiological benefits versus metabolic cautions for{' '}
                <strong className="font-semibold text-slate-800">
                  {activeAnalysis.foodName}
                </strong>
              </p>
            </div>
            <div className="text-xs text-slate-500 font-mono tabular-nums">
              {activeAnalysis.advantages.length} Advantages ·{' '}
              {activeAnalysis.disadvantages.length} Disadvantages
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Advantages Panel */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                    <h3 className="text-base font-bold text-slate-900 font-display">
                      Nutritional Advantages (Why It Is Good)
                    </h3>
                  </div>
                  <span className="text-xs font-medium text-emerald-700">
                    Health Benefits
                  </span>
                </div>

                <div className="divide-y divide-slate-200">
                  {activeAnalysis.advantages.map((adv, index) => (
                    <div key={index} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                      <div className="flex items-baseline justify-between gap-4">
                        <h4 className="text-sm font-semibold text-slate-900">
                          0{index + 1}. {adv.title}
                        </h4>
                        <span className="text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
                          {adv.impactLevel}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {adv.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actionable Clinical Upgrade Tip */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
                <div className="text-xs font-semibold text-slate-800">
                  Dietitian Optimization Tip
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeAnalysis.healthierSwapTip}
                </p>
              </div>
            </div>

            {/* Disadvantages Panel */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3.5">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0" />
                    <h3 className="text-base font-bold text-slate-900 font-display">
                      Nutritional Disadvantages (Drawbacks & Risks)
                    </h3>
                  </div>
                  <span className="text-xs font-medium text-rose-700">
                    Metabolic Cautions
                  </span>
                </div>

                <div className="divide-y divide-slate-200">
                  {activeAnalysis.disadvantages.map((dis, index) => (
                    <div key={index} className="py-4 first:pt-1 last:pb-1 space-y-1.5">
                      <div className="flex items-baseline justify-between gap-4">
                        <h4 className="text-sm font-semibold text-slate-900">
                          0{index + 1}. {dis.title}
                        </h4>
                        <span
                          className={`text-xs font-medium whitespace-nowrap shrink-0 ${
                            dis.riskLevel.includes('High')
                              ? 'text-rose-700 font-semibold'
                              : 'text-amber-700'
                          }`}
                        >
                          {dis.riskLevel}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {dis.detail}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Micronutrient Highlights Table inside right column footer */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-800">
                    Key Vitamins, Minerals & Bioactives (% Daily Value)
                  </span>
                </div>
                <div className="divide-y divide-slate-100 text-xs">
                  {activeAnalysis.micronutrients.map((micro, idx) => (
                    <div
                      key={idx}
                      className="py-2 flex items-center justify-between gap-4"
                    >
                      <div>
                        <span className="font-medium text-slate-900">{micro.name}</span>
                        <span className="text-slate-400 mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-slate-500">{micro.role}</span>
                      </div>
                      <div className="font-mono tabular-nums text-right shrink-0">
                        <span className="font-semibold text-slate-900">{micro.amount}</span>
                        <span className="text-slate-400 mx-1">/</span>
                        <span className="text-emerald-700 font-medium">
                          {micro.dailyValuePercent}% DV
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 4: Interactive Component-by-Component Ingredient Ledger */}
        <section id="ingredients-breakdown" className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div className="space-y-1">
                <h2 className="text-lg font-bold text-slate-900 font-display">
                  Detected Ingredient & Macro Breakdown
                </h2>
                <p className="text-xs text-slate-600">
                  Uncheck any component below (e.g., remove fries or bun) to simulate how
                  modifying your plate changes Total Calories and Protein.
                </p>
              </div>

              {/* Search & Quality Filter Controls */}
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={ingredientSearch}
                  onChange={(e) => setIngredientSearch(e.target.value)}
                  placeholder="Filter ingredients..."
                  className="px-3 py-1.5 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {['All', 'Nutrient-Dense', 'Balanced', 'Calorie-Dense / Limit'].map(
                    (filterLabel) => (
                      <button
                        key={filterLabel}
                        type="button"
                        onClick={() => setIngredientQualityFilter(filterLabel)}
                        className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          ingredientQualityFilter === filterLabel
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {filterLabel}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* High-Density Data Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <th className="py-3 pr-4">Include</th>
                    <th className="py-3 px-4">Detected Component</th>
                    <th className="py-3 px-4">Classification</th>
                    <th className="py-3 px-4 text-right">Est. Weight</th>
                    <th className="py-3 px-4 text-right">Calories</th>
                    <th className="py-3 px-4 text-right">Protein</th>
                    <th className="py-3 px-4 text-right">Carbs</th>
                    <th className="py-3 pl-4 text-right">Fat</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {filteredIngredients.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 text-center text-xs text-slate-500">
                        No ingredients match the current filter.{' '}
                        <button
                          type="button"
                          onClick={() => {
                            setIngredientSearch('');
                            setIngredientQualityFilter('All');
                          }}
                          className="text-emerald-700 font-semibold underline ml-1 cursor-pointer"
                        >
                          Reset Filter
                        </button>
                      </td>
                    </tr>
                  ) : (
                    filteredIngredients.map((item) => {
                      const isExcluded = Boolean(excludedIngredients[item.originalIndex]);
                      return (
                        <tr
                          key={item.originalIndex}
                          className={`hover:bg-slate-50/90 transition-colors ${
                            isExcluded ? 'opacity-45 bg-slate-50/50' : ''
                          }`}
                        >
                          <td className="py-3 pr-4">
                            <input
                              type="checkbox"
                              checked={!isExcluded}
                              onChange={() =>
                                toggleIngredientExclusion(item.originalIndex)
                              }
                              aria-label={`Include ${item.name}`}
                              className="w-4 h-4 accent-emerald-700 rounded cursor-pointer"
                            />
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-slate-900">{item.name}</div>
                            <div className="text-xs text-slate-500">{item.note}</div>
                          </td>
                          <td className="py-3 px-4 text-xs">
                            <span
                              className={`font-medium ${
                                item.qualityVerdict.includes('Limit')
                                  ? 'text-rose-700'
                                  : item.qualityVerdict.includes('Nutrient-Dense')
                                  ? 'text-emerald-700'
                                  : 'text-slate-700'
                              }`}
                            >
                              {item.qualityVerdict}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                            {Math.round(item.estimatedWeightGrams * portionMultiplier)}g
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                            {Math.round(item.calories * portionMultiplier)} kcal
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-emerald-800">
                            {(item.proteinGrams * portionMultiplier).toFixed(1)}g
                          </td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-600">
                            {(item.carbsGrams * portionMultiplier).toFixed(1)}g
                          </td>
                          <td className="py-3 pl-4 text-right font-mono tabular-nums text-slate-600">
                            {(item.fatGrams * portionMultiplier).toFixed(1)}g
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-200 bg-slate-50/70 font-semibold text-sm">
                    <td colSpan={3} className="py-3.5 px-4 text-slate-800">
                      Active Plate Total ({portionMultiplier}x Serving)
                      {effectiveMetrics.hasExclusions && (
                        <button
                          type="button"
                          onClick={() => setExcludedIngredients({})}
                          className="ml-3 text-xs text-emerald-700 font-medium underline cursor-pointer"
                        >
                          Restore All Ingredients
                        </button>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-600">
                      —
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900">
                      {effectiveMetrics.calories} kcal
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-800">
                      {effectiveMetrics.protein}g
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                      {effectiveMetrics.carbs}g
                    </td>
                    <td className="py-3.5 pl-4 text-right font-mono tabular-nums text-slate-700">
                      {effectiveMetrics.fat}g
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>
        </section>

        {/* Section 5: Cumulative Daily Calorie & Protein Intake Ledger */}
        <section id="daily-tracker" className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <h2 className="text-lg font-bold text-slate-900 font-display">
                  Daily Calorie & Protein Intake Ledger
                </h2>
                <p className="text-xs text-slate-600">
                  Track scanned meals against your daily calorie budget and protein target
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditingTargets((prev) => !prev)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {isEditingTargets ? 'Done Editing Goals' : 'Edit Daily Goals'}
                </button>
                <button
                  type="button"
                  onClick={handleLogCurrentMeal}
                  className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  + Add Active Meal
                </button>
              </div>
            </div>

            {isEditingTargets && (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Daily Calorie Target (kcal)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    max={6000}
                    value={dailyTargets.calories}
                    onChange={(e) =>
                      setDailyTargets((prev) => ({
                        ...prev,
                        calories: Number(e.target.value) || 2000,
                      }))
                    }
                    className="w-full px-3 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Daily Protein Target (grams)
                  </label>
                  <input
                    type="number"
                    min={30}
                    max={400}
                    value={dailyTargets.protein}
                    onChange={(e) =>
                      setDailyTargets((prev) => ({
                        ...prev,
                        protein: Number(e.target.value) || 140,
                      }))
                    }
                    className="w-full px-3 py-1.5 text-sm font-mono bg-white border border-slate-300 rounded-md"
                  />
                </div>
              </div>
            )}

            {/* Progress Bars for Daily Calories & Daily Protein */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Cumulative Daily Calories
                  </span>
                  <span className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                    {dailyTotals.calories} / {dailyTargets.calories} kcal (
                    {Math.round((dailyTotals.calories / dailyTargets.calories) * 100)}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((dailyTotals.calories / dailyTargets.calories) * 100)
                      )}%`,
                    }}
                    className={`h-full transition-all duration-200 ${
                      dailyTotals.calories > dailyTargets.calories
                        ? 'bg-rose-600'
                        : 'bg-slate-900'
                    }`}
                  />
                </div>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold text-emerald-800">
                    Cumulative Daily Protein
                  </span>
                  <span className="text-sm font-mono font-bold text-emerald-900 tabular-nums">
                    {dailyTotals.protein}g / {dailyTargets.protein}g (
                    {Math.round((dailyTotals.protein / dailyTargets.protein) * 100)}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((dailyTotals.protein / dailyTargets.protein) * 100)
                      )}%`,
                    }}
                    className="h-full bg-emerald-600 transition-all duration-200"
                  />
                </div>
              </div>
            </div>

            {/* Logged Meals Table */}
            {dailyLedger.length === 0 ? (
              <div className="py-8 text-center space-y-2 border border-dashed border-slate-200 rounded-lg">
                <p className="text-sm font-medium text-slate-700">
                  No meals logged in your daily ledger yet.
                </p>
                <p className="text-xs text-slate-500">
                  Scan a meal above and click &ldquo;Log to Daily Intake&rdquo; to track
                  cumulative calories and protein.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
                      <th className="py-2.5 pr-4">Time</th>
                      <th className="py-2.5 px-4">Logged Food</th>
                      <th className="py-2.5 px-4">Verdict</th>
                      <th className="py-2.5 px-4 text-right">Calories</th>
                      <th className="py-2.5 px-4 text-right">Protein</th>
                      <th className="py-2.5 px-4 text-right">Carbs / Fat</th>
                      <th className="py-2.5 pl-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {dailyLedger.map((entry) => (
                      <tr key={entry.logId} className="hover:bg-slate-50">
                        <td className="py-3 pr-4 font-mono text-xs text-slate-500 tabular-nums">
                          {entry.loggedAt}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            type="button"
                            onClick={() => setActiveAnalysis(entry.analysis)}
                            className="font-semibold text-slate-900 hover:text-emerald-700 text-left cursor-pointer"
                          >
                            {entry.analysis.foodName}
                          </button>
                          <div className="text-xs text-slate-500 font-mono tabular-nums">
                            {entry.portionMultiplier}x serving
                          </div>
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <span
                            className={`font-semibold ${
                              entry.analysis.verdict === 'Good'
                                ? 'text-emerald-700'
                                : entry.analysis.verdict === 'Moderate'
                                ? 'text-amber-700'
                                : 'text-rose-700'
                            }`}
                          >
                            {entry.analysis.verdict} ({entry.analysis.healthScore}/100)
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                          {entry.effectiveCalories} kcal
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold text-emerald-800 tabular-nums">
                          {entry.effectiveProtein}g
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 tabular-nums">
                          {entry.effectiveCarbs}g C · {entry.effectiveFat}g F
                        </td>
                        <td className="py-3 pl-4 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveLedgerEntry(entry.logId)}
                            className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                            aria-label="Remove entry"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* PC & Mobile App Installation Modal */}
      {showInstallModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-xl p-6 space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900 font-display">
                  Add NutriLens to Your PC Desktop
                </h3>
                <p className="text-xs text-slate-500">
                  Download a 1-click desktop launcher or create a shortcut directly
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-sm text-slate-700">
              {/* 1-Click Direct Download Option */}
              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-lg space-y-3">
                <div className="font-semibold text-emerald-950">
                  Way 1: 1-Click Download Desktop App Launcher (Easiest)
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Click a button below to download a ready-made launcher directly to your PC. Move the downloaded file to your <strong>Desktop</strong> and double-click it anytime to open NutriLens as a standalone app window:
                </p>
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      const appUrl = window.location.origin;
                      const batContent = [
                        '@echo off',
                        'start msedge --app="' + appUrl + '" || start chrome --app="' + appUrl + '" || start "" "' + appUrl + '"',
                      ].join('\r\n');
                      const blob = new Blob([batContent], { type: 'application/octet-stream' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'NutriLens-Desktop-App.bat';
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                    }}
                    className="px-3.5 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Windows App Launcher (.bat)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      const appUrl = window.location.origin;
                      const shortcutContent = `[InternetShortcut]\r\nURL=${appUrl}\r\nIconIndex=0\r\n`;
                      const blob = new Blob([shortcutContent], { type: 'text/plain' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'NutriLens Food Scanner.url';
                      document.body.appendChild(a);
                      a.click();
                      document.body.removeChild(a);
                      URL.revokeObjectURL(url);
                    }}
                    className="px-3.5 py-2 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-100 border border-slate-300 rounded-lg flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-700" />
                    <span>Download Desktop Shortcut (.url)</span>
                  </button>
                </div>
              </div>

              {/* Right-Click on Windows Desktop Method */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="font-semibold text-slate-900">
                  Way 2: Create a Native Desktop App Window Directly on Windows
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-700 leading-relaxed">
                  <li>
                    Go to your <strong>PC Desktop</strong>, right-click on an empty space, and click <strong>New</strong> &rarr; <strong>Shortcut</strong>.
                  </li>
                  <li>
                    Paste the following command into the location box and click <strong>Next</strong>:
                    <div className="mt-1.5 flex items-center gap-2">
                      <pre className="flex-1 p-2 bg-slate-900 text-slate-100 rounded font-mono text-[11px] overflow-x-auto select-all">
                        msedge.exe --app={window.location.origin}
                      </pre>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(`msedge.exe --app=${window.location.origin}`);
                        }}
                        className="px-2.5 py-2 text-[11px] font-semibold bg-slate-200 hover:bg-slate-300 text-slate-800 rounded shrink-0 cursor-pointer"
                      >
                        Copy
                      </button>
                    </div>
                  </li>
                  <li>
                    Type <strong>NutriLens Food Scanner</strong> as the name and click <strong>Finish</strong>. Double-clicking this icon opens NutriLens in its own standalone desktop window without browser tabs.
                  </li>
                </ol>
              </div>

              <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="font-semibold text-slate-900">
                  Way 3: Download Full Source Code & Run Locally on Your PC
                </div>
                <ol className="list-decimal list-inside space-y-1.5 text-xs text-slate-600 leading-relaxed">
                  <li>
                    Install <strong>Node.js (v20+)</strong> from <span className="font-mono">nodejs.org</span> on your PC.
                  </li>
                  <li>
                    In the top-right toolbar of Google AI Studio, click the <strong>Download ZIP</strong> (or <strong>Export to GitHub</strong>) button and extract the folder on your PC.
                  </li>
                  <li>
                    Inside the extracted folder, copy <span className="font-mono">.env.example</span> to a new file named <span className="font-mono">.env</span> and paste your Gemini API key: <span className="font-mono">GEMINI_API_KEY=&quot;your_key_here&quot;</span>.
                  </li>
                  <li>
                    Open Terminal / Command Prompt in that folder and run:
                    <pre className="mt-1.5 p-2.5 bg-slate-900 text-slate-100 rounded font-mono text-xs overflow-x-auto">
                      npm install{'\n'}npm run dev
                    </pre>
                  </li>
                  <li>
                    Open <span className="font-mono">http://localhost:3000</span> in your browser (where you can also click <strong>Install App</strong> to pin it to your desktop).
                  </li>
                </ol>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200">
              {isInstallable && (
                <button
                  type="button"
                  onClick={async () => {
                    await install();
                    setShowInstallModal(false);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg cursor-pointer"
                >
                  Trigger Browser Install Now
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowInstallModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg cursor-pointer"
              >
                Close Guide
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quiet Clinical Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 px-6 mt-12">
        <div className="max-w-[1360px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <span>
            NutriLens Clinical Food Scanner — Quantitative Calorie, Protein & Health
            Verdict Analysis
          </span>
          <span>
            Estimates are calculated from visual portion geometry and USDA standard food
            composition references.
          </span>
        </div>
      </footer>
    </div>
  );
}
