import { useState, useEffect, useRef, useMemo } from 'react';
import { 
  motion, 
  AnimatePresence 
} from 'motion/react';
import { 
  Beaker, 
  Droplet, 
  BookOpen, 
  Award, 
  Info, 
  HelpCircle, 
  Activity, 
  ClipboardList, 
  ShieldAlert, 
  Sparkles, 
  Layers, 
  RotateCcw, 
  CheckCircle2, 
  XCircle, 
  TrendingDown, 
  Printer, 
  FileCheck,
  ChevronRight,
  ArrowRight
} from 'lucide-react';
import { LIQUIDS, QUIZ_QUESTIONS, POST_LAB_QUESTIONS, LiquidProperty } from './data';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<'theory' | 'penny' | 'paperclip' | 'report' | 'quiz'>('theory');
  
  // Student Context
  const [studentName, setStudentName] = useState('Alex Chemist');
  const [labTimeLeft, setLabTimeLeft] = useState(1800); // 30 minutes in seconds
  const [isTimerRunning, setIsTimerRunning] = useState(true);

  // Timer Effect
  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = setInterval(() => {
      setLabTimeLeft(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // --- Penny Lab State ---
  const [selectedLiquid, setSelectedLiquid] = useState<LiquidProperty>(LIQUIDS[0]);
  const [dropCount, setDropCount] = useState(0);
  const [isSpilled, setIsSpilled] = useState(false);
  const [isDropping, setIsDropping] = useState(false);
  const [pennyTrials, setPennyTrials] = useState<Array<{ liquidId: string; trial: number; count: number }>>([
    { liquidId: 'water', trial: 1, count: 27 },
    { liquidId: 'water', trial: 2, count: 25 },
    { liquidId: 'soap', trial: 1, count: 11 },
    { liquidId: 'alcohol', trial: 1, count: 8 },
  ]);
  const [showSpillFlash, setShowSpillFlash] = useState(false);
  
  // Calculated actual limit for the current trial to introduce realistic variance
  const [currentTrialLimit, setCurrentTrialLimit] = useState(26);

  // Calculate dynamic limit when changing liquid or resetting
  const determineNewLimit = (liquid: LiquidProperty, trialNum: number) => {
    // Generate a pseudorandom variance based on trial index to simulate experimental error
    const variance = Math.floor(Math.sin(trialNum * 15) * 2); // -2 to +2 drops
    return Math.max(3, liquid.maxDropsBase + variance);
  };

  useEffect(() => {
    const liquidTrialsCount = pennyTrials.filter(t => t.liquidId === selectedLiquid.id).length;
    setCurrentTrialLimit(determineNewLimit(selectedLiquid, liquidTrialsCount + 1));
  }, [selectedLiquid, pennyTrials]);

  // Handle dropper squeeze animation
  const squeezeDropper = () => {
    if (isSpilled || isDropping) return;
    setIsDropping(true);

    // Simulate drop falling animation timing
    setTimeout(() => {
      const nextCount = dropCount + 1;
      
      if (nextCount >= currentTrialLimit) {
        setDropCount(currentTrialLimit);
        setIsSpilled(true);
        setShowSpillFlash(true);
        setTimeout(() => setShowSpillFlash(false), 500);
      } else {
        setDropCount(nextCount);
      }
      setIsDropping(false);
    }, 600);
  };

  const handleResetPenny = () => {
    setDropCount(0);
    setIsSpilled(false);
    const liquidTrialsCount = pennyTrials.filter(t => t.liquidId === selectedLiquid.id).length;
    setCurrentTrialLimit(determineNewLimit(selectedLiquid, liquidTrialsCount + 1));
  };

  const logPennyTrial = () => {
    if (dropCount === 0) return;
    const sameLiquidTrials = pennyTrials.filter(t => t.liquidId === selectedLiquid.id);
    const nextTrialNum = sameLiquidTrials.length + 1;
    
    setPennyTrials(prev => [
      ...prev,
      { liquidId: selectedLiquid.id, trial: nextTrialNum, count: dropCount }
    ]);
    
    handleResetPenny();
  };

  const deleteTrial = (liquidId: string, trial: number) => {
    setPennyTrials(prev => prev.filter(t => !(t.liquidId === liquidId && t.trial === trial)));
  };

  // --- Paperclip Lab State ---
  const [paperclipState, setPaperclipState] = useState<'idle' | 'floating' | 'sinking' | 'sunk'>('idle');
  const [paperclipSoapAdded, setPaperclipSoapAdded] = useState(false);
  const [isSoapDispensing, setIsSoapDispensing] = useState(false);

  const resetPaperclipLab = () => {
    setPaperclipState('idle');
    setPaperclipSoapAdded(false);
    setIsSoapDispensing(false);
  };

  const placePaperclip = () => {
    if (paperclipState !== 'idle') return;
    setPaperclipState('floating');
  };

  const addSoapToBeaker = () => {
    if (paperclipState !== 'floating' || isSoapDispensing || paperclipSoapAdded) return;
    setIsSoapDispensing(true);

    // Drop soap animation
    setTimeout(() => {
      setPaperclipSoapAdded(true);
      setIsSoapDispensing(false);
      
      // Delay slightly before paperclip breaks tension and sinks
      setTimeout(() => {
        setPaperclipState('sinking');
        setTimeout(() => {
          setPaperclipState('sunk');
        }, 1200);
      }, 800);
    }, 800);
  };

  // --- Theory Molecular Level Sandbox State ---
  const [sandboxSurfactant, setSandboxSurfactant] = useState(false);
  const [hoveredMolecule, setHoveredMolecule] = useState<number | null>(null);

  // Pre-generate stable positions for 18 water molecules (6 surface, 12 bulk)
  const WATER_MOLECULES = useMemo(() => [
    // Surface row (y: 20)
    { id: 1, x: 15, y: 22, type: 'surface', label: 'W1' },
    { id: 2, x: 31, y: 22, type: 'surface', label: 'W2' },
    { id: 3, x: 49, y: 22, type: 'surface', label: 'W3' },
    { id: 4, x: 67, y: 22, type: 'surface', label: 'W4' },
    { id: 5, x: 83, y: 22, type: 'surface', label: 'W5' },
    
    // Middle row (y: 50)
    { id: 6, x: 10, y: 52, type: 'bulk', label: 'W6' },
    { id: 7, x: 26, y: 48, type: 'bulk', label: 'W7' },
    { id: 8, x: 42, y: 55, type: 'bulk', label: 'W8' },
    { id: 9, x: 58, y: 47, type: 'bulk', label: 'W9' },
    { id: 10, x: 74, y: 53, type: 'bulk', label: 'W10' },
    { id: 11, x: 90, y: 49, type: 'bulk', label: 'W11' },
    
    // Bottom row (y: 80)
    { id: 12, x: 18, y: 81, type: 'bulk', label: 'W12' },
    { id: 13, x: 35, y: 78, type: 'bulk', label: 'W13' },
    { id: 14, x: 51, y: 82, type: 'bulk', label: 'W14' },
    { id: 15, x: 69, y: 79, type: 'bulk', label: 'W15' },
    { id: 16, x: 85, y: 83, type: 'bulk', label: 'W16' },
  ], []);

  // Surfactant positions matching surface slots
  const SURFACTANTS = [
    { id: 101, x: 23, y: 15 },
    { id: 102, x: 40, y: 15 },
    { id: 103, x: 58, y: 15 },
    { id: 104, x: 75, y: 15 },
  ];

  // --- Lab Report State ---
  const [postLabSelections, setPostLabSelections] = useState<Record<string, number | null>>({
    'pl-1': null,
    'pl-2': null,
  });
  const [showPostLabFeedback, setShowPostLabFeedback] = useState(false);
  const [essayAnswer, setEssayAnswer] = useState('');
  const [essayAnswer2, setEssayAnswer2] = useState('');
  const [isReportSubmitted, setIsReportSubmitted] = useState(false);

  // Computes average drop counts for logged data
  const averages = useMemo(() => {
    const data: Record<string, { sum: number; count: number; avg: number }> = {
      water: { sum: 0, count: 0, avg: 0 },
      soap: { sum: 0, count: 0, avg: 0 },
      alcohol: { sum: 0, count: 0, avg: 0 },
    };

    pennyTrials.forEach(t => {
      if (data[t.liquidId]) {
        data[t.liquidId].sum += t.count;
        data[t.liquidId].count += 1;
      }
    });

    Object.keys(data).forEach(key => {
      if (data[key].count > 0) {
        data[key].avg = parseFloat((data[key].sum / data[key].count).toFixed(1));
      }
    });

    return data;
  }, [pennyTrials]);

  // Post-lab grade checker
  const postLabScore = useMemo(() => {
    let score = 0;
    POST_LAB_QUESTIONS.forEach(q => {
      if (postLabSelections[q.id] === q.correctIndex) {
        score += 1;
      }
    });
    return score;
  }, [postLabSelections]);

  // --- Quiz Tab State ---
  const [currentQuizIdx, setCurrentQuizIdx] = useState(0);
  const [selectedQuizOpt, setSelectedQuizOpt] = useState<number | null>(null);
  const [hasCheckedQuizOpt, setHasCheckedQuizOpt] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const handleQuizAnswer = (optionIdx: number) => {
    if (hasCheckedQuizOpt) return;
    setSelectedQuizOpt(optionIdx);
  };

  const checkQuizAnswer = () => {
    if (selectedQuizOpt === null || hasCheckedQuizOpt) return;
    setHasCheckedQuizOpt(true);
    if (selectedQuizOpt === QUIZ_QUESTIONS[currentQuizIdx].correctIndex) {
      setQuizScore(prev => prev + 1);
    }
  };

  const handleNextQuizQuestion = () => {
    setSelectedQuizOpt(null);
    setHasCheckedQuizOpt(false);
    if (currentQuizIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuizIdx(prev => prev + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const resetQuiz = () => {
    setCurrentQuizIdx(0);
    setSelectedQuizOpt(null);
    setHasCheckedQuizOpt(false);
    setQuizScore(0);
    setQuizFinished(false);
  };

  // Sign & Print Report
  const triggerPrint = () => {
    window.print();
  };

  return (
    <div id="surface-tension-lab-root" className="min-h-screen bg-paper text-ink font-sans flex flex-col antialiased">
      
      {/* HEADER SECTION */}
      <header className="bg-cream text-ink px-4 py-5 md:px-8 flex flex-col md:flex-row md:items-center md:justify-between border-b-3 border-double border-ink/30">
        <div className="flex items-center gap-3">
          <div className="bg-ink text-paper p-2.5 rounded-none flex items-center justify-center">
            <Beaker className="h-6 w-6 text-paper" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs bg-accent-burgundy text-paper font-mono font-bold px-2 py-0.5 rounded-none uppercase tracking-wider">Chem 101L</span>
              <span className="text-xs text-ink/75 font-serif italic">Interactive Laboratory</span>
            </div>
            <h1 className="text-2xl font-normal font-display tracking-tight text-ink mt-0.5">
              Molecular Forces & Surface Tension Virtual Lab
            </h1>
          </div>
        </div>

        {/* Info panel */}
        <div className="mt-4 md:mt-0 flex flex-wrap items-center gap-4">
          {/* Student Profile Input */}
          <div className="bg-paper px-3 py-1.5 rounded-none border border-editorial-border text-xs flex items-center gap-2 text-ink shadow-2xs">
            <span className="text-accent-burgundy font-medium font-serif italic">Student Name:</span>
            <input 
              type="text" 
              value={studentName} 
              onChange={(e) => setStudentName(e.target.value)}
              className="bg-transparent border-b border-ink/20 text-ink font-semibold focus:outline-hidden focus:border-accent-burgundy w-32 px-1 text-center transition-all font-serif"
              placeholder="Enter Your Name"
              title="Student signature for lab report"
            />
          </div>

          {/* Countdown timer */}
          <div className="bg-paper px-4 py-1.5 rounded-none border border-editorial-border text-xs font-mono flex items-center gap-2 text-ink shadow-2xs">
            <Activity className="h-4 w-4 text-accent-burgundy animate-pulse" />
            <span className="text-ink/70">Lab Session Time:</span>
            <span className={`font-bold ${labTimeLeft < 300 ? 'text-accent-burgundy animate-pulse' : 'text-ink'}`}>
              {formatTime(labTimeLeft)}
            </span>
          </div>
        </div>
      </header>

      {/* LAB NOTIFICATION BOARD BAR */}
      <div className="bg-paper px-4 py-2.5 border-b border-ink/15 flex items-center justify-between overflow-x-auto text-xs text-ink/80 font-medium">
        <div className="flex items-center gap-2 min-w-max">
          <span className="bg-accent-burgundy text-paper font-mono font-bold px-1.5 py-0.5 text-[10px] tracking-wider rounded-none">OBJECTIVE:</span>
          <span className="font-serif italic text-ink/90">Quantify surface tension using drops-on-penny, observe surfactant action, and analyze intermolecular hydrogen bonding networks.</span>
        </div>
        <div className="hidden lg:flex items-center gap-4 text-[11px] text-ink/60 font-mono">
          <span>🔬 DI Water Target: ~24-28 drops</span>
          <span>🧼 Soap Target: ~10-14 drops</span>
          <span>🧪 Alcohol Target: ~6-10 drops</span>
        </div>
      </div>

      {/* MAIN CONTAINER */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* SIDEBAR NAVIGATION - 3 Columns wide on large screens */}
        <nav className="lg:col-span-3 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 scrollbar-none border-b lg:border-b-0 border-editorial-border">
          <div className="hidden lg:block text-ink/50 font-mono text-[10px] uppercase font-bold tracking-widest px-3 mb-2">
            Lab Core Modules
          </div>

          <button
            id="tab-btn-theory"
            onClick={() => setActiveTab('theory')}
            className={`flex items-center gap-3 px-4 py-3 rounded-none font-serif text-sm transition-all text-left w-full min-w-max md:min-w-0 border ${
              activeTab === 'theory' 
                ? 'bg-cream text-ink border-ink font-semibold border-l-4 border-l-accent-burgundy pl-5' 
                : 'bg-paper text-ink/70 hover:bg-cream/40 border-editorial-border'
            }`}
          >
            <BookOpen className="h-4.5 w-4.5 shrink-0" />
            <div className="leading-tight">
              <div>1. Theory & Molecular Level</div>
              <span className={`text-[10px] block ${activeTab === 'theory' ? 'text-accent-burgundy/80 italic' : 'text-ink/40'}`}>Understand intermolecular forces</span>
            </div>
          </button>

          <button
            id="tab-btn-penny"
            onClick={() => setActiveTab('penny')}
            className={`flex items-center gap-3 px-4 py-3 rounded-none font-serif text-sm transition-all text-left w-full min-w-max md:min-w-0 border ${
              activeTab === 'penny' 
                ? 'bg-cream text-ink border-ink font-semibold border-l-4 border-l-accent-burgundy pl-5' 
                : 'bg-paper text-ink/70 hover:bg-cream/40 border-editorial-border'
            }`}
          >
            <Droplet className="h-4.5 w-4.5 shrink-0" />
            <div className="leading-tight">
              <div>2. Drops on Penny Lab</div>
              <span className={`text-[10px] block ${activeTab === 'penny' ? 'text-accent-burgundy/80 italic' : 'text-ink/40'}`}>Simulate volume dome trials</span>
            </div>
          </button>

          <button
            id="tab-btn-paperclip"
            onClick={() => setActiveTab('paperclip')}
            className={`flex items-center gap-3 px-4 py-3 rounded-none font-serif text-sm transition-all text-left w-full min-w-max md:min-w-0 border ${
              activeTab === 'paperclip' 
                ? 'bg-cream text-ink border-ink font-semibold border-l-4 border-l-accent-burgundy pl-5' 
                : 'bg-paper text-ink/70 hover:bg-cream/40 border-editorial-border'
            }`}
          >
            <Layers className="h-4.5 w-4.5 shrink-0" />
            <div className="leading-tight">
              <div>3. Paperclip Flotation</div>
              <span className={`text-[10px] block ${activeTab === 'paperclip' ? 'text-accent-burgundy/80 italic' : 'text-ink/40'}`}>Observe surfactants breaking tension</span>
            </div>
          </button>

          <button
            id="tab-btn-report"
            onClick={() => setActiveTab('report')}
            className={`flex items-center gap-3 px-4 py-3 rounded-none font-serif text-sm transition-all text-left w-full min-w-max md:min-w-0 border relative ${
              activeTab === 'report' 
                ? 'bg-cream text-ink border-ink font-semibold border-l-4 border-l-accent-burgundy pl-5' 
                : 'bg-paper text-ink/70 hover:bg-cream/40 border-editorial-border'
            }`}
          >
            <ClipboardList className="h-4.5 w-4.5 shrink-0" />
            <div className="leading-tight">
              <div>4. Lab Notebook & Chart</div>
              <span className={`text-[10px] block ${activeTab === 'report' ? 'text-accent-burgundy/80 italic' : 'text-ink/40'}`}>Analyze trials & complete report</span>
            </div>
            {pennyTrials.length > 0 && (
              <span className="absolute top-2 right-2 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-burgundy opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-burgundy"></span>
              </span>
            )}
          </button>

          <button
            id="tab-btn-quiz"
            onClick={() => setActiveTab('quiz')}
            className={`flex items-center gap-3 px-4 py-3 rounded-none font-serif text-sm transition-all text-left w-full min-w-max md:min-w-0 border ${
              activeTab === 'quiz' 
                ? 'bg-cream text-ink border-ink font-semibold border-l-4 border-l-accent-burgundy pl-5' 
                : 'bg-paper text-ink/70 hover:bg-cream/40 border-editorial-border'
            }`}
          >
            <Award className="h-4.5 w-4.5 shrink-0" />
            <div className="leading-tight">
              <div>5. Lab Quiz Challenge</div>
              <span className={`text-[10px] block ${activeTab === 'quiz' ? 'text-accent-burgundy/80 italic' : 'text-ink/40'}`}>Self-check conceptual understanding</span>
            </div>
          </button>

          {/* Quick Lab Checklist Card */}
          <div className="hidden lg:block mt-6 bg-cream/55 text-ink p-4 rounded-none border border-editorial-border text-xs space-y-3 shadow-2xs">
            <h4 className="font-serif text-accent-burgundy font-bold uppercase tracking-wider flex items-center gap-1.5 border-b border-editorial-border pb-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Progress Checklist
            </h4>
            <ul className="space-y-2 font-serif text-ink/90">
              <li className="flex items-center gap-2">
                <input type="checkbox" checked={pennyTrials.length >= 6} readOnly className="accent-accent-burgundy text-accent-burgundy" />
                <span className={pennyTrials.length >= 6 ? 'line-through text-ink/40' : ''}>Record ≥ 6 total trials</span>
              </li>
              <li className="flex items-center gap-2">
                <input type="checkbox" checked={pennyTrials.some(t => t.liquidId === 'water') && pennyTrials.some(t => t.liquidId === 'soap') && pennyTrials.some(t => t.liquidId === 'alcohol')} readOnly className="accent-accent-burgundy text-accent-burgundy" />
                <span className={(pennyTrials.some(t => t.liquidId === 'water') && pennyTrials.some(t => t.liquidId === 'soap') && pennyTrials.some(t => t.liquidId === 'alcohol')) ? 'line-through text-ink/40' : ''}>Test all 3 liquid phases</span>
              </li>
              <li className="flex items-center gap-2">
                <input type="checkbox" checked={paperclipState === 'sunk'} readOnly className="accent-accent-burgundy text-accent-burgundy" />
                <span className={paperclipState === 'sunk' ? 'line-through text-ink/40' : ''}>Sink paperclip with soap</span>
              </li>
              <li className="flex items-center gap-2">
                <input type="checkbox" checked={isReportSubmitted} readOnly className="accent-accent-burgundy text-accent-burgundy" />
                <span className={isReportSubmitted ? 'line-through text-ink/40' : ''}>Submit lab worksheet</span>
              </li>
            </ul>
            <div className="pt-2 border-t border-editorial-border text-[10px] text-ink/60 italic leading-relaxed">
              Instructor signature is active once worksheet is signed and submitted.
            </div>
          </div>
        </nav>

        {/* WORKSPACE STAGE - 9 Columns wide */}
        <main className="lg:col-span-9 flex flex-col gap-6">
          <AnimatePresence mode="wait">
            
            {/* THEORY & MOLECULAR VIEW TAB */}
            {activeTab === 'theory' && (
              <motion.div
                key="theory-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* Visual Intro Banner */}
                <div className="bg-paper p-6 rounded-none border border-editorial-border shadow-2xs">
                  <h2 className="text-xl font-normal font-display text-ink flex items-center gap-2 border-b border-ink/15 pb-3">
                    <BookOpen className="h-5.5 w-5.5 text-accent-burgundy" />
                    Background Chemistry & Theoretical Principles
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6 mt-4">
                    <div className="md:col-span-7 space-y-3.5 text-ink/80 text-sm leading-relaxed font-serif">
                      <p>
                        In a sample of liquid water, molecules pull on one another via electromagnetic attractions known as <span className="font-semibold text-ink">intermolecular forces (IMFs)</span>. Water molecules are extremely polar; the highly electronegative oxygen atom pulls electron density away from hydrogen atoms, creating powerful dipole attractions called <span className="font-semibold text-accent-burgundy">Hydrogen Bonds</span>.
                      </p>
                      <p>
                        In the <span className="italic font-medium text-ink">bulk liquid</span>, molecules are surrounded on all sides and experience cohesive attractions in 360 degrees, resulting in a net force of zero. 
                      </p>
                      <p>
                        However, molecules at the <span className="italic font-medium text-accent-burgundy">surface boundary</span> only have liquid neighbors below and to their sides. This imbalance pulls surface molecules inward toward the bulk, contracting the liquid surface and behaving like an elastic sheet under tension. This phenomenon is called <span className="font-semibold text-ink">Surface Tension</span>.
                      </p>
                    </div>
                    <div className="md:col-span-5 bg-cream text-ink p-5 rounded-none border-l-4 border-accent-burgundy text-xs space-y-3 border-y border-r border-editorial-border shadow-2xs">
                      <h3 className="font-mono text-accent-burgundy font-bold uppercase tracking-wider flex items-center gap-1.5">
                        <Info className="h-4 w-4" /> Lab Safety & Protocols
                      </h3>
                      <ul className="space-y-2 leading-relaxed font-serif text-ink/90">
                        <li className="flex gap-2">
                          <span className="text-accent-burgundy font-bold">⚠️</span>
                          <span><strong>Isopropyl Alcohol (70%)</strong> is highly flammable. Keep away from heat sources or open laboratory burners.</span>
                        </li>
                        <li className="flex gap-2">
                          <span className="text-accent-burgundy font-bold">⚠️</span>
                          <span><strong>Surfactants (Soap)</strong> are mild eye irritants. If spilled on hands, rinse thoroughly. Wearing eye protection is advised.</span>
                        </li>
                        <li className="flex gap-2">
                          <span className="text-accent-burgundy font-bold">✓</span>
                          <span>Keep droppers at a consistent vertical angle (~90°) and height above the penny (approx. 2 cm) to ensure uniform droplet volume.</span>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Interactive Molecular Sandbox Visualizer */}
                <div className="bg-paper p-6 rounded-none border border-editorial-border shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-ink/15 pb-4 mb-4 gap-3">
                    <div>
                      <h3 className="text-lg font-normal font-display text-ink flex items-center gap-2">
                        <Layers className="h-5 w-5 text-accent-burgundy" />
                        Microscopic Interactive Sandbox
                      </h3>
                      <p className="text-xs text-ink/65 font-serif italic mt-0.5">
                        Observe cohesive forces at the interface. Hover over water molecules to calculate vector forces.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 self-start sm:self-center">
                      <span className="text-xs font-serif font-semibold text-ink/70">Chemical Phase:</span>
                      <button
                        onClick={() => setSandboxSurfactant(false)}
                        className={`px-3.5 py-1.5 rounded-none text-xs font-serif font-medium border transition-all ${
                          !sandboxSurfactant 
                            ? 'bg-ink text-paper border-ink font-semibold' 
                            : 'bg-cream text-ink/80 hover:bg-cream/85 border-editorial-border'
                        }`}
                      >
                        Pure Deionized Water
                      </button>
                      <button
                        onClick={() => setSandboxSurfactant(true)}
                        className={`px-3.5 py-1.5 rounded-none text-xs font-serif font-medium border transition-all ${
                          sandboxSurfactant 
                            ? 'bg-accent-burgundy text-paper border-accent-burgundy font-semibold' 
                            : 'bg-cream text-ink/80 hover:bg-cream/85 border-editorial-border'
                        }`}
                      >
                        Add Surfactant (Soap)
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {/* Visual Stage */}
                    <div className="md:col-span-8 flex flex-col items-center">
                      <div className="relative w-full h-[280px] bg-[#FAF8F5] rounded-none border border-editorial-border overflow-hidden flex items-end">
                        
                        {/* Air Boundary Label */}
                        <div className="absolute top-3 left-4 text-[10px] font-mono tracking-widest uppercase text-ink/40">
                          Air Phase (Gaseous)
                        </div>

                        {/* Liquid Phase Water Body */}
                        <div className="absolute bottom-0 left-0 right-0 h-[220px] bg-sky-100/30 border-t-2 border-sky-300">
                          <div className="absolute -top-3.5 right-4 text-[10px] font-mono tracking-widest uppercase text-accent-ink">
                            Liquid Interface (Tension Layer)
                          </div>
                        </div>

                        {/* Interactive SVG Overlay for cohesive vector lines */}
                        <svg className="absolute inset-0 w-full h-full pointer-events-none">
                          {/* Draw attraction lines when molecule is hovered */}
                          {hoveredMolecule !== null && (() => {
                            const activeMol = WATER_MOLECULES.find(m => m.id === hoveredMolecule);
                            if (!activeMol) return null;

                            // Draw cohesive lines to other nearby molecules
                            return WATER_MOLECULES.map(other => {
                              if (other.id === activeMol.id) return null;
                              const dist = Math.hypot(other.x - activeMol.x, other.y - activeMol.y);
                              
                              // Attraction cutoff limit
                              if (dist < 28) {
                                return (
                                  <line
                                    key={`line-${other.id}`}
                                    x1={`${activeMol.x}%`}
                                    y1={`${activeMol.y + 20}%`}
                                    x2={`${other.x}%`}
                                    y2={`${other.y + 20}%`}
                                    className={`${sandboxSurfactant ? 'stroke-dashed stroke-red-400' : 'stroke-sky-400/80'} stroke-[2] opacity-75`}
                                  />
                                );
                              }
                              return null;
                            });
                          })()}

                          {/* Show net vector force downward for surface molecules */}
                          {hoveredMolecule !== null && (() => {
                            const activeMol = WATER_MOLECULES.find(m => m.id === hoveredMolecule);
                            if (!activeMol) return null;

                            if (activeMol.type === 'surface') {
                              return (
                                <g>
                                  {/* Red net downward force vector */}
                                  <line
                                    x1={`${activeMol.x}%`}
                                    y1={`${activeMol.y + 20}%`}
                                    x2={`${activeMol.x}%`}
                                    y2={`${activeMol.y + 35}%`}
                                    className="stroke-accent-burgundy stroke-[3] marker-end"
                                    markerEnd="url(#arrow)"
                                  />
                                  <text
                                    x={`${activeMol.x + 3}%`}
                                    y={`${activeMol.y + 30}%`}
                                    className="fill-accent-burgundy font-serif text-[10px] italic font-bold"
                                  >
                                    Net Inward Pull
                                  </text>
                                </g>
                              );
                            } else {
                              return (
                                <g>
                                  <circle
                                    cx={`${activeMol.x}%`}
                                    cy={`${activeMol.y + 20}%`}
                                    r="20"
                                    className="fill-none stroke-accent-forest stroke-[1.5] stroke-dasharray-[2,2]"
                                  />
                                  <text
                                    x={`${activeMol.x + 3}%`}
                                    y={`${activeMol.y + 30}%`}
                                    className="fill-accent-forest font-serif text-[10px] italic font-bold"
                                  >
                                    Net Force = 0
                                  </text>
                                </g>
                              );
                            }
                          })()}

                          {/* Define SVG marker for vector arrows */}
                          <defs>
                            <marker
                              id="arrow"
                              viewBox="0 0 10 10"
                              refX="5"
                              refY="5"
                              markerWidth="6"
                              markerHeight="6"
                              orient="auto-start-reverse"
                            >
                              <path d="M 0 0 L 10 5 L 0 10 z" className="fill-accent-burgundy" />
                            </marker>
                          </defs>
                        </svg>

                        {/* Rendering Surfactant soap molecules on the surface */}
                        <AnimatePresence>
                          {sandboxSurfactant && SURFACTANTS.map((surf) => (
                            <motion.div
                              key={surf.id}
                              initial={{ y: -50, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              exit={{ y: -50, opacity: 0 }}
                              transition={{ duration: 0.5, type: 'spring' }}
                              style={{ left: `${surf.x}%`, top: `${surf.y + 5}%` }}
                              className="absolute -translate-x-1/2 flex flex-col items-center pointer-events-none z-10"
                            >
                              {/* Polar Hydrophilic Head (pink/green sphere) */}
                              <div className="w-5 h-5 rounded-full bg-accent-forest border border-emerald-300 shadow-xs flex items-center justify-center text-[8px] text-white font-bold">
                                H
                              </div>
                              {/* Nonpolar Hydrophobic Tail (crimped tail sticking straight up out of water) */}
                              <div className="w-0.5 h-7 bg-amber-650 border border-amber-500 origin-bottom" style={{ transform: 'rotate(5deg)' }}></div>
                            </motion.div>
                          ))}
                        </AnimatePresence>

                        {/* Rendering Water molecules */}
                        {WATER_MOLECULES.map((mol) => {
                          const isHovered = hoveredMolecule === mol.id;
                          return (
                            <div
                              key={mol.id}
                              style={{ left: `${mol.x}%`, bottom: `${100 - mol.y - 20}%` }}
                              className="absolute -translate-x-1/2 translate-y-1/2 cursor-crosshair z-20 group"
                              onMouseEnter={() => setHoveredMolecule(mol.id)}
                              onMouseLeave={() => setHoveredMolecule(null)}
                            >
                              <div className={`w-8 h-8 rounded-full flex flex-col items-center justify-center transition-all ${
                                mol.type === 'surface' 
                                  ? 'bg-[#2E5E8A] hover:bg-[#1E4366] text-white border-2 border-white' 
                                  : 'bg-paper border border-sky-300 text-accent-ink'
                              } ${isHovered ? 'scale-115 ring-2 ring-accent-burgundy shadow-md' : 'shadow-xs'}`}>
                                <span className="text-[9px] font-mono font-bold leading-none">{mol.label}</span>
                                <span className="text-[6px] font-mono font-medium leading-none opacity-85">H₂O</span>
                              </div>

                              {/* Tiny hover tooltip */}
                              <div className="absolute top-10 left-1/2 -translate-x-1/2 bg-ink text-paper text-[9px] font-mono px-2 py-0.5 rounded-none opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                                {mol.type === 'surface' ? 'Surface Molecule' : 'Bulk Molecule'}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* sandbox sidebar explanation */}
                    <div className="md:col-span-4 bg-cream p-4 rounded-none border border-editorial-border flex flex-col justify-between shadow-2xs">
                      <div className="space-y-3">
                        <h4 className="text-xs font-bold font-mono uppercase tracking-wider text-ink/55 border-b border-editorial-border pb-1">
                          Interactive Analysis
                        </h4>
                        
                        {hoveredMolecule === null ? (
                          <div className="text-ink/60 text-xs py-4 flex flex-col items-center justify-center text-center gap-2 border border-dashed border-editorial-border rounded-none bg-paper/60">
                            <HelpCircle className="h-8 w-8 text-ink/20 animate-bounce" />
                            <span className="font-serif">Hover over any <strong>H₂O</strong> molecule to see cohesive attraction vectors.</span>
                          </div>
                        ) : (
                          <div className="bg-paper p-3 rounded-none border border-editorial-border space-y-2.5 shadow-2xs">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-ink font-mono">
                                Molecule: {WATER_MOLECULES.find(m => m.id === hoveredMolecule)?.label}
                              </span>
                              <span className={`text-[10px] px-2 py-0.5 rounded-none font-serif font-semibold italic ${
                                WATER_MOLECULES.find(m => m.id === hoveredMolecule)?.type === 'surface'
                                  ? 'bg-accent-burgundy/10 text-accent-burgundy'
                                  : 'bg-accent-forest/10 text-accent-forest'
                              }`}>
                                {WATER_MOLECULES.find(m => m.id === hoveredMolecule)?.type === 'surface' ? 'Surface Phase' : 'Bulk Phase'}
                              </span>
                            </div>

                            <div className="text-[11.5px] space-y-1.5 text-ink/80 leading-relaxed font-serif">
                              <div>
                                <strong>Forces Experienced:</strong>{' '}
                                {WATER_MOLECULES.find(m => m.id === hoveredMolecule)?.type === 'surface' 
                                  ? 'Attracted only sideways and downwards.' 
                                  : 'Attracted in all directions uniformly.'}
                              </div>
                              <div className="font-mono text-ink/60 text-[10px] mt-1.5 pt-1.5 border-t border-editorial-border/40">
                                <strong>Net Vector Force:</strong>{' '}
                                {WATER_MOLECULES.find(m => m.id === hoveredMolecule)?.type === 'surface' 
                                  ? '⬇ Downward Vector Pulling Inward' 
                                  : '∅ Equilibrium (Zero Net Force)'}
                              </div>
                            </div>
                          </div>
                        )}

                        <div className="bg-paper p-3.5 rounded-none border border-editorial-border text-[11.5px] leading-normal text-ink/90 font-serif space-y-2 shadow-2xs">
                          <h5 className="font-bold flex items-center gap-1 text-accent-burgundy">
                            <Sparkles className="h-3 w-3 text-accent-burgundy" />
                            {sandboxSurfactant ? 'Surfactant Mechanism' : 'Cohesive Forces'}
                          </h5>
                          <p className="italic text-ink/80 leading-relaxed">
                            {sandboxSurfactant 
                              ? 'Soap molecules wedge themselves at the boundary. Their nonpolar tails disrupt the hydrogen bonding framework, dropping surface tension from 73 to 25 mN/m!' 
                              : 'Pure water molecules pack tightly, and the surface layers pull inward, creating a powerful membrane that can support insects or paperclips.'}
                          </p>
                        </div>
                      </div>

                      <div className="pt-4 border-t border-editorial-border mt-4 flex items-center justify-between">
                        <span className="text-[10px] text-ink/40 font-mono">Surface Tension Lab v1.2</span>
                        <button
                          onClick={() => setActiveTab('penny')}
                          className="text-xs text-accent-burgundy hover:text-accent-burgundy/80 font-bold font-serif flex items-center gap-1 group transition-all"
                        >
                          Proceed to Penny Lab <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* DROPS ON A PENNY LAB TAB */}
            {activeTab === 'penny' && (
              <motion.div
                key="penny-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-6"
              >
                {/* Left Side: Simulation Controls & Liquid Profiles (7 Cols) */}
                <div className="md:col-span-7 space-y-6">
                  
                  {/* Phase Selector Card */}
                  <div className="bg-paper p-6 rounded-none border border-editorial-border shadow-2xs">
                    <h3 className="text-base font-normal font-display text-ink mb-3 flex items-center gap-1.5 border-b border-editorial-border pb-1.5">
                      <Beaker className="h-5 w-5 text-accent-burgundy" />
                      Step 1: Choose Liquid Phase to Test
                    </h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {LIQUIDS.map((liq) => (
                        <button
                          key={liq.id}
                          onClick={() => {
                            setSelectedLiquid(liq);
                            handleResetPenny();
                          }}
                          className={`flex flex-col text-left p-3.5 rounded-none border transition-all ${
                            selectedLiquid.id === liq.id
                              ? 'border-accent-burgundy bg-cream font-semibold ring-1 ring-accent-burgundy/25'
                              : 'border-editorial-border bg-paper hover:bg-cream/40'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-ink leading-tight font-serif">
                              {liq.name.split(' ')[0]}
                            </span>
                            <span className="text-[10px] font-mono bg-cream text-ink/70 px-1 border border-editorial-border/65">
                              {liq.formula}
                            </span>
                          </div>
                          
                          <div className="mt-3 font-mono text-[9px] text-ink/40 uppercase tracking-wider">Surface Tension</div>
                          <div className="text-base font-bold text-ink font-mono tracking-tight leading-none mt-1">
                            {liq.surfaceTension} <span className="text-[9px] text-ink/50 font-sans font-normal">mN/m</span>
                          </div>
                          <div className="mt-2 flex items-center gap-1.5 text-[9px] text-ink/60 font-serif">
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              liq.imfStrength === 'Very Strong' ? 'bg-accent-forest' : liq.imfStrength === 'Moderate' ? 'bg-[#C49B32]' : 'bg-accent-burgundy'
                            }`} />
                            <span>IMFs: {liq.imfStrength}</span>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Selected Liquid Spec Card */}
                    <div className="bg-cream/45 p-4 rounded-none border border-editorial-border text-xs mt-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-bold text-accent-burgundy">CHEMICAL PROPERTIES PROFILE:</span>
                        <span className="text-[10px] font-mono bg-paper text-ink px-2 py-0.5 rounded-none border border-editorial-border">
                          IMFs: {selectedLiquid.imfType}
                        </span>
                      </div>
                      <p className="text-ink/85 leading-relaxed text-[11.5px] font-serif">
                        {selectedLiquid.description}
                      </p>
                      <div className="pt-2 border-t border-editorial-border grid grid-cols-2 gap-4 font-mono text-[10px] text-ink/50">
                        <div>
                          <span>Liquid Density: </span>
                          <strong className="text-ink">{selectedLiquid.density} g/cm³</strong>
                        </div>
                        <div>
                          <span>Estimated Limit: </span>
                          <strong className="text-ink">~{selectedLiquid.maxDropsBase} drops</strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Simulator Stage Card */}
                  <div className="bg-paper p-6 rounded-none border border-editorial-border shadow-2xs relative overflow-hidden">
                    
                    {/* Splash animation layer on spill */}
                    <AnimatePresence>
                      {showSpillFlash && (
                        <motion.div 
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 0.15 }}
                          exit={{ opacity: 0 }}
                          className="absolute inset-0 bg-accent-burgundy pointer-events-none z-50 animate-splash"
                        />
                      )}
                    </AnimatePresence>

                    <h3 className="text-base font-normal font-display text-ink mb-3 flex items-center gap-1.5 border-b border-editorial-border pb-1.5">
                      <Activity className="h-5 w-5 text-accent-burgundy" />
                      Step 2: Squeeze Dropper over Penny
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                      
                      {/* Virtual Laboratory Viewport (7 Cols) */}
                      <div className="sm:col-span-7 bg-[#0D131A] h-[280px] rounded-none border border-ink relative flex flex-col justify-between p-4 shadow-inner">
                        
                        {/* Interactive digital read-out */}
                        <div className="flex justify-between items-center z-10">
                          <div className="font-mono text-[9px] text-green-400 bg-green-950/80 px-2 py-1 rounded-none border border-green-900">
                            SYSTEM ACTIVE | {selectedLiquid.formula}
                          </div>
                          <div className="font-mono text-[9px] text-cyan-400 bg-black px-2 py-1 rounded-none border border-slate-800">
                            TEMP: 20.0°C
                          </div>
                        </div>

                        {/* Drop count display instrument */}
                        <div className="absolute top-14 left-4 z-10 flex flex-col items-start bg-black border border-slate-800 p-2.5 rounded-none">
                          <span className="font-mono text-[8px] uppercase tracking-wider text-slate-400">Drop Counter</span>
                          <div id="drop-count-readout" className="font-mono text-2xl font-bold text-[#E6B055]">
                            {dropCount.toString().padStart(2, '0')}
                          </div>
                          <span className="font-mono text-[8.5px] text-slate-400 mt-0.5">
                            Status: {isSpilled ? (
                              <span className="text-red-400 font-semibold uppercase animate-pulse">Spilled!</span>
                            ) : (
                              <span className="text-green-400">Stable Dome</span>
                            )}
                          </span>
                        </div>

                        {/* Interactive Virtual Canvas */}
                        <div className="flex-1 w-full flex flex-col items-center justify-end pb-4 relative">
                          
                          {/* 1. Dropper Assembly */}
                          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-20 flex flex-col items-center">
                            {/* Dropper Bulb */}
                            <div className={`w-8 h-8 rounded-full bg-red-600 border border-red-500 shadow-sm transition-transform cursor-pointer flex items-center justify-center ${isDropping ? 'scale-y-75' : ''}`} onClick={squeezeDropper} title="Click bulb to dispense drop">
                              <span className="text-[7px] text-white font-mono font-bold">PRESS</span>
                            </div>
                            {/* Glass stem */}
                            <div className="w-2.5 h-10 bg-white/20 border-x border-b border-white/40 flex items-end justify-center">
                              {/* Fluid column inside stem */}
                              {!isSpilled && (
                                <div 
                                  className="w-1.5 bg-sky-400/80 transition-all rounded-xs" 
                                  style={{ 
                                    height: '70%', 
                                    backgroundColor: selectedLiquid.fluidColor,
                                    opacity: isDropping ? 0.3 : 0.8
                                  }} 
                                  />
                              )}
                            </div>
                            {/* Tip */}
                            <div className="w-1 h-2 bg-white/30 border-x border-b border-white/50 relative">
                              {/* Droplet forming animation */}
                              <AnimatePresence>
                                {isDropping && (
                                  <motion.div
                                    key="falling-drop"
                                    initial={{ y: 0, scale: 0.3, opacity: 1 }}
                                    animate={{ y: 90, scale: 1, opacity: 1 }}
                                    exit={{ scale: 1.2, opacity: 0 }}
                                    transition={{ duration: 0.5, ease: 'easeIn' }}
                                    className="absolute left-1/2 -translate-x-1/2 w-2 h-3.5 rounded-full bg-sky-300 shadow-xs"
                                    style={{ 
                                      backgroundColor: selectedLiquid.fluidColor,
                                      borderRadius: '100% 100% 100% 100% / 120% 120% 80% 80%' 
                                    }}
                                  />
                                )}
                              </AnimatePresence>
                            </div>
                          </div>

                          {/* 2. Copper Penny Container Platform */}
                          <div className="relative w-40 h-20 mt-16 flex items-center justify-center">
                            
                            {/* Penny 3D Base */}
                            <div className="absolute bottom-1 w-24 h-1 bg-amber-900 border-b border-black rounded-full z-0 opacity-80" />
                            
                            {/* Penny Surface Circular Mesh */}
                            <div className="w-24 h-5 rounded-full bg-gradient-to-r from-amber-700 via-amber-600 to-amber-800 border border-amber-500 shadow-md flex items-center justify-center relative z-10 overflow-hidden">
                              {/* Lincoln Emblem inside the coin */}
                              <div className="absolute w-12 h-2 border border-amber-600/30 rounded-full" />
                              <div className="absolute text-[6px] font-serif font-bold text-amber-900/60 leading-none">
                                IN GOD WE TRUST
                              </div>
                            </div>

                            {/* 3. The Liquid Dome Model */}
                            {!isSpilled && dropCount > 0 && (
                              <div 
                                className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 pointer-events-none transition-all duration-300"
                                style={{
                                  // Water: domes up tall, Soap: domes wider but medium height, Alcohol: wide and flat
                                  width: `${
                                    selectedLiquid.id === 'water'
                                      ? 40 + dropCount * 1.5 
                                      : selectedLiquid.id === 'soap'
                                      ? 46 + dropCount * 2.2
                                      : 50 + dropCount * 3
                                  }px`,
                                  height: `${
                                    selectedLiquid.id === 'water'
                                      ? dropCount * 1.6
                                      : selectedLiquid.id === 'soap'
                                      ? dropCount * 0.9
                                      : dropCount * 0.6
                                  }px`,
                                  maxHeight: '44px',
                                  background: selectedLiquid.domeColor,
                                  border: '1px solid rgba(255, 255, 255, 0.4)',
                                  borderRadius: '50% 50% 0 0 / 100% 100% 0 0',
                                  boxShadow: 'inset 0 4px 6px rgba(255, 255, 255, 0.4), 0 2px 4px rgba(0, 0, 0, 0.2)'
                                }}
                              />
                            )}

                            {/* Spilled puddle layer */}
                            {isSpilled && (
                              <div 
                                className="absolute bottom-3 w-32 h-2.5 z-20 rounded-full opacity-70 pointer-events-none transition-all"
                                style={{
                                  background: selectedLiquid.domeColor,
                                  border: '1px solid rgba(255, 255, 255, 0.3)',
                                  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2)'
                                }}
                              />
                            )}

                          </div>

                        </div>

                        {/* Instructional hint inside simulator */}
                        <div className="text-center font-mono text-[8px] text-slate-500 border-t border-slate-800/80 pt-2 flex items-center justify-between">
                          <span>Virtual Stage 1A</span>
                          <span>Click PRESS/Squeeze to Dispense</span>
                        </div>
                      </div>

                      {/* Control Panel (5 Cols) */}
                      <div className="sm:col-span-5 flex flex-col justify-center gap-3">
                        <button
                          id="btn-release-drop"
                          onClick={squeezeDropper}
                          disabled={isSpilled || isDropping}
                          className={`w-full py-3 px-4 rounded-none font-bold text-sm border transition-all ${
                            isSpilled
                              ? 'bg-cream text-ink/35 cursor-not-allowed border-editorial-border font-serif'
                              : 'bg-accent-burgundy text-paper hover:bg-accent-burgundy/95 border-accent-burgundy active:scale-99 font-serif'
                          }`}
                        >
                          <Droplet className={`h-4.5 w-4.5 ${isDropping ? 'animate-bounce' : ''}`} />
                          Squeeze Dropper
                        </button>

                        <button
                          id="btn-log-trial"
                          onClick={logPennyTrial}
                          disabled={dropCount === 0}
                          className={`w-full py-2.5 px-4 rounded-none font-medium text-xs border transition-all ${
                            dropCount > 0
                              ? 'bg-cream text-ink border-ink hover:bg-cream/70 font-serif'
                              : 'bg-paper text-ink/35 border-editorial-border cursor-not-allowed font-serif'
                          }`}
                        >
                          <ClipboardList className="h-4 w-4" />
                          Log Current Trial ({dropCount} Drops)
                        </button>

                        <button
                          id="btn-clean-penny"
                          onClick={handleResetPenny}
                          className="w-full py-2.5 px-4 rounded-none font-medium text-xs bg-paper text-ink/80 hover:bg-cream border border-editorial-border flex items-center justify-center gap-2 transition-all font-serif"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Wipe & Clean Penny
                        </button>

                        <div className="mt-2 bg-cream border-l-3 border-accent-burgundy p-3.5 text-[11px] text-ink border-y border-r border-editorial-border rounded-none shadow-2xs font-serif leading-relaxed">
                          <p className="font-semibold flex items-center gap-1 text-accent-burgundy font-mono text-[10px] uppercase tracking-wider">
                            <ShieldAlert className="h-3.5 w-3.5" /> Physical Mechanics
                          </p>
                          <p className="mt-1 italic text-ink/80">
                            Each liquid can sustain drops until gravity&apos;s force exceeds the vertical surface tension vector holding the droplet dome cohesive boundary.
                          </p>
                        </div>
                      </div>

                    </div>
                  </div>

                </div>

                {/* Right Side: Mini Data Recorder & Instructions (5 Cols) */}
                <div className="md:col-span-5 space-y-6">
                  
                  {/* Current Liquid Logging Table */}
                  <div className="bg-paper p-5 rounded-none border border-editorial-border shadow-2xs flex flex-col justify-between min-h-[360px]">
                    <div>
                      <div className="flex items-center justify-between border-b border-editorial-border pb-3 mb-3">
                        <h4 className="text-sm font-normal font-display text-ink flex items-center gap-1.5">
                          <ClipboardList className="h-4 w-4 text-accent-burgundy" />
                          Logged Trial Records
                        </h4>
                        <span className="text-[10px] font-mono bg-cream text-ink px-2.5 py-0.5 rounded-none border border-editorial-border">
                          Total Logged: {pennyTrials.length}
                        </span>
                      </div>

                      {pennyTrials.length === 0 ? (
                        <div className="text-center py-12 text-ink/50 text-xs flex flex-col items-center justify-center gap-2 font-serif italic">
                          <HelpCircle className="h-8 w-8 text-ink/15" />
                          <span>No trials logged yet. Squeeze drops and click &quot;Log Current Trial&quot; to build chemistry data.</span>
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                          <table className="w-full text-xs text-left">
                            <thead>
                              <tr className="border-b border-editorial-border text-ink/50 uppercase text-[9px] font-mono font-semibold tracking-wider">
                                <th className="pb-1.5">Liquid</th>
                                <th className="pb-1.5 text-center">Trial</th>
                                <th className="pb-1.5 text-right">Drops</th>
                                <th className="pb-1.5 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody>
                              {pennyTrials.map((item, idx) => {
                                const liqObj = LIQUIDS.find(l => l.id === item.liquidId);
                                return (
                                  <tr key={`${item.liquidId}-${item.trial}-${idx}`} className="border-b border-editorial-border/40 text-ink/80 hover:bg-cream/30 transition-colors font-serif">
                                    <td className="py-2 font-semibold text-ink">
                                      {liqObj?.name.split(' ')[0]}
                                    </td>
                                    <td className="py-2 text-center font-mono text-ink/60">
                                      #{item.trial}
                                    </td>
                                    <td className="py-2 text-right font-mono font-bold text-accent-burgundy">
                                      {item.count}
                                    </td>
                                    <td className="py-2 text-right">
                                      <button 
                                        onClick={() => deleteTrial(item.liquidId, item.trial)}
                                        className="text-[10px] text-accent-burgundy hover:text-accent-burgundy/80 font-serif italic px-1 hover:underline"
                                        title="Delete trial record"
                                      >
                                        Delete
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-editorial-border mt-4 space-y-2">
                      <div className="flex justify-between items-center text-[11px] font-mono text-ink/60">
                        <span>Water Avg:</span>
                        <strong className="text-ink font-bold">{averages.water.avg || 'N/A'}</strong>
                      </div>
                      <div className="flex justify-between items-center text-[11px] font-mono text-ink/60">
                        <span>Soap Avg:</span>
                        <strong className="text-ink font-bold">{averages.soap.avg || 'N/A'}</strong>
                      </div>
                      <div className="flex justify-between items-center text-[11px] font-mono text-ink/60">
                        <span>Alcohol Avg:</span>
                        <strong className="text-ink font-bold">{averages.alcohol.avg || 'N/A'}</strong>
                      </div>

                      <button
                        onClick={() => setActiveTab('paperclip')}
                        className="w-full mt-3 py-2 bg-ink hover:bg-ink/90 text-paper text-xs font-bold rounded-none flex items-center justify-center gap-1.5 transition-all font-serif"
                      >
                        Proceed to Paperclip Lab <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Scientific Explanation Box */}
                  <div className="bg-cream border border-editorial-border text-ink p-5 rounded-none shadow-2xs space-y-3">
                    <h4 className="font-display font-normal text-base text-accent-burgundy flex items-center gap-1.5 border-b border-editorial-border pb-1">
                      <Info className="h-4 w-4" />
                      Molecular Dynamics Explanation
                    </h4>
                    <p className="text-[11.5px] text-ink/80 font-serif leading-relaxed">
                      Pure water molecules assemble in dense tetrahedral clusters held together by extensive networks of Hydrogen bonds. Because oxygen is highly electronegative, it carries a strong partial negative charge, while hydrogen is partially positive.
                    </p>
                    <p className="text-[11.5px] text-ink/80 font-serif leading-relaxed italic">
                      When soap surfactant molecules enter the liquid, they gather at the air-water boundary. Their nonpolar tails point outward, interrupting the hydrogen-bond structures. This lowers the cohesive forces, which prevents the liquid dome from bulging, making it spill at much lower drop volumes.
                    </p>
                  </div>

                </div>
              </motion.div>
            )}

            {/* PAPERCLIP FLOTATION LAB TAB */}
            {activeTab === 'paperclip' && (
              <motion.div
                key="paperclip-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-6"
              >
                {/* Simulator Side (7 Cols) */}
                <div className="md:col-span-7 space-y-6">
                  
                  <div className="bg-paper p-6 rounded-none border border-editorial-border shadow-2xs">
                    <h2 className="text-lg font-normal font-display text-ink mb-2 flex items-center gap-2 border-b border-editorial-border pb-1.5">
                      <Layers className="h-5.5 w-5.5 text-accent-burgundy" />
                      Floating Steel Paperclip Experiment
                    </h2>
                    <p className="text-xs text-ink/75 mb-4 font-serif leading-relaxed">
                      Steel has a density of 7.8 g/cm³, far denser than liquid water (1.0 g/cm³). Lower the paperclip to see surface tension act as an elastic skin, then introduce soap to witness the molecular mechanics of surfactant collapse.
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
                      
                      {/* Laboratory Beaker Stage (7 Cols) */}
                      <div className="sm:col-span-8 bg-[#0D131A] h-[300px] rounded-none border border-ink relative overflow-hidden flex flex-col justify-between p-4 shadow-inner">
                        
                        {/* Digital Instruments Panel */}
                        <div className="flex justify-between items-center z-10">
                          <span className="font-mono text-[8px] bg-sky-950 text-sky-400 border border-sky-900 px-2 py-0.5 rounded-none">
                            LIQUID: DI WATER
                          </span>
                          <span className="font-mono text-[8px] bg-black text-slate-400 px-2 py-0.5 rounded-none border border-slate-800">
                            COHESIVE TENSION: {paperclipSoapAdded ? 'LOW (~25 mN/m)' : 'HIGH (~73 mN/m)'}
                          </span>
                        </div>

                        {/* Beaker Vector graphic rendering */}
                        <div className="flex-1 w-full flex flex-col items-center justify-end relative">
                          
                          {/* Beaker Outline overlay */}
                          <div className="absolute bottom-0 w-36 h-[220px] border-x-4 border-b-4 border-white/40 rounded-b-lg flex flex-col justify-end">
                            
                            {/* Water Body */}
                            <div className={`w-full transition-all duration-700 relative`} style={{ height: '75%', backgroundColor: 'rgba(56, 189, 248, 0.25)' }}>
                              
                              {/* Meniscus/Surface Curve layer */}
                              <div className="absolute -top-3 left-0 right-0 h-6 border-t-2 border-sky-400 rounded-full transition-colors" style={{ backgroundColor: 'rgba(56, 189, 248, 0.4)' }} />

                              {/* Rising soap molecules if soap added */}
                              {paperclipSoapAdded && (
                                <div className="absolute inset-x-0 top-0 h-4 flex justify-around pointer-events-none">
                                  <span className="text-[8px] text-emerald-400 animate-bounce">🧼</span>
                                  <span className="text-[8px] text-emerald-400 animate-bounce delay-150">🧼</span>
                                  <span className="text-[8px] text-emerald-400 animate-bounce delay-300">🧼</span>
                                </div>
                              )}

                              {/* Interactive Floating Paperclip rendering */}
                              {paperclipState !== 'idle' && (
                                <motion.div
                                  className="absolute left-1/2 -translate-x-1/2"
                                  initial={{ y: -60 }}
                                  animate={
                                    paperclipState === 'floating'
                                      ? { y: -8, rotate: 0 }
                                      : paperclipState === 'sinking'
                                      ? { y: 60, rotate: 15 }
                                      : { y: 130, rotate: 30 }
                                  }
                                  transition={{ 
                                    type: paperclipState === 'sinking' ? 'tween' : 'spring', 
                                    duration: paperclipState === 'sinking' ? 1.2 : 0.8,
                                    ease: 'easeIn'
                                  }}
                                >
                                  {/* Steel SVG paperclip */}
                                  <svg className="w-14 h-6 text-slate-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)] fill-none stroke-current stroke-[1.8]" viewBox="0 0 24 24">
                                    <path d="M12 2A4 4 0 0 0 8 6v12a4 4 0 0 0 8 0V6a2 2 0 0 0-4 0v10a1 1 0 0 0 2 0V8" />
                                  </svg>
                                  
                                  {/* Small localized surface distortion line */}
                                  {paperclipState === 'floating' && (
                                    <div className="absolute top-1.5 -left-1 w-16 h-1 border-b border-sky-300 opacity-60 rounded-full scale-y-150 animate-pulse" />
                                  )}
                                </motion.div>
                              )}

                              {/* Rising bubbles when paperclip is sinking or sunk */}
                              {(paperclipState === 'sinking' || paperclipState === 'sunk') && (
                                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                                  <div className="absolute bottom-2 left-1/2 w-1 h-1 bg-white/45 rounded-full animate-ping" />
                                  <div className="absolute bottom-6 left-[45%] w-1.5 h-1.5 bg-white/40 rounded-full animate-ping delay-100" />
                                  <div className="absolute bottom-12 left-[55%] w-2 h-2 bg-white/35 rounded-full animate-ping delay-250" />
                                </div>
                              )}

                            </div>
                          </div>

                          {/* Soap Dropper hanging above beaker */}
                          <div className="absolute top-0 right-4 w-10 h-24 flex flex-col items-center">
                            <div className={`w-6 h-6 rounded-full bg-emerald-500 border border-emerald-400 transition-transform ${isSoapDispensing ? 'scale-y-75' : ''}`} />
                            <div className="w-1.5 h-12 bg-white/20 border-x border-white/40" />
                            <div className="w-0.5 h-2 bg-white/30" />
                            {isSoapDispensing && (
                              <motion.div
                                initial={{ y: 0, opacity: 1, scale: 0.5 }}
                                animate={{ y: 80, opacity: 0.8, scale: 1 }}
                                transition={{ duration: 0.8, ease: 'easeIn' }}
                                className="w-2.5 h-2.5 rounded-full bg-emerald-400 border border-emerald-300 absolute"
                                style={{ top: 38 }}
                              />
                            )}
                          </div>

                        </div>

                        {/* Lab Stage footer feedback */}
                        <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 border-t border-slate-900 pt-1.5 mt-2">
                          <span>Experiment 3B</span>
                          <span>
                            Current Action:{' '}
                            <strong className="text-[#E6B055]">
                              {paperclipState === 'idle' && 'Lower Paperclip'}
                              {paperclipState === 'floating' && 'Add Soap Dropper'}
                              {paperclipState === 'sinking' && 'Soap Spreading...'}
                              {paperclipState === 'sunk' && 'Gravity Settled (Density Wins)'}
                            </strong>
                          </span>
                        </div>
                      </div>

                      {/* Side Control buttons (5 Cols) */}
                      <div className="sm:col-span-4 flex flex-col justify-center gap-3">
                        <button
                          id="btn-place-paperclip"
                          onClick={placePaperclip}
                          disabled={paperclipState !== 'idle'}
                          className={`w-full py-3 px-4 rounded-none font-bold text-sm flex items-center justify-center gap-2 transition-all border ${
                            paperclipState === 'idle'
                              ? 'bg-ink hover:bg-ink/90 text-paper border-ink font-serif'
                              : 'bg-cream text-ink/35 border-editorial-border cursor-not-allowed font-serif'
                          }`}
                        >
                          <Layers className="h-4 w-4" />
                          Place Paperclip
                        </button>

                        <button
                          id="btn-add-soap-beaker"
                          onClick={addSoapToBeaker}
                          disabled={paperclipState !== 'floating' || paperclipSoapAdded}
                          className={`w-full py-3 px-4 rounded-none font-bold text-sm flex items-center justify-center gap-2 transition-all border ${
                            paperclipState === 'floating' && !paperclipSoapAdded
                              ? 'bg-accent-burgundy hover:bg-accent-burgundy/90 text-paper border-accent-burgundy font-serif'
                              : 'bg-cream text-ink/35 border-editorial-border cursor-not-allowed font-serif'
                          }`}
                        >
                          <Droplet className="h-4 w-4" />
                          Add Soap (Surfactant)
                        </button>

                        <button
                          id="btn-reset-beaker"
                          onClick={resetPaperclipLab}
                          className="w-full py-2.5 px-4 rounded-none font-medium text-xs bg-paper text-ink/80 hover:bg-cream border border-editorial-border flex items-center justify-center gap-2 transition-all font-serif"
                        >
                          <RotateCcw className="h-4 w-4" />
                          Reset Beaker Liquid
                        </button>

                        <div className="mt-4 bg-cream border-l-3 border-accent-burgundy p-3.5 text-[11px] text-ink border-y border-r border-editorial-border rounded-none shadow-2xs font-serif leading-relaxed">
                          <h4 className="font-semibold flex items-center gap-1 text-accent-burgundy font-mono text-[10px] uppercase tracking-wider">
                            <Info className="h-3.5 w-3.5" />
                            How this works:
                          </h4>
                          <p className="mt-1 italic text-ink/80">
                            Because water has strong hydrogen bonding, molecules at the surface lock together to resist stretching. This supports the steel clip. Soap molecules wedge inside, break these hydrogen bridges, and the surface skin collapses instantly.
                          </p>
                        </div>
                      </div>

                    </div>
                  </div>

                </div>

                {/* Vector Micro-View Side Panel (5 Cols) */}
                <div className="md:col-span-5 space-y-6">
                  
                  {/* Schematic Zoom Card */}
                  <div className="bg-paper p-5 rounded-none border border-editorial-border shadow-2xs flex flex-col justify-between h-full">
                    <div>
                      <h4 className="text-xs font-bold font-mono uppercase tracking-widest text-ink/40 mb-3 border-b border-editorial-border pb-1.5">
                        Microscope Vector Analysis
                      </h4>

                      <div className="bg-[#0D131A] rounded-none border border-ink p-4 flex flex-col items-center justify-center relative min-h-[220px]">
                        {paperclipState === 'idle' && (
                          <div className="text-slate-400 text-xs text-center p-6 space-y-2 font-serif italic">
                            <Beaker className="h-10 w-10 mx-auto text-slate-600 animate-pulse" />
                            <p>Beaker water is currently calm. Place the paperclip to begin force monitoring.</p>
                          </div>
                        )}

                        {paperclipState === 'floating' && (
                          <div className="w-full space-y-4">
                            {/* Graphic showing curved surface layer */}
                            <div className="flex flex-col items-center">
                              <span className="text-[10px] text-sky-400 font-mono mb-2">INTERFACE DEFLECTION (ZOOMED)</span>
                              <svg className="w-full h-24" viewBox="0 0 200 80">
                                {/* Curved interface membrane line */}
                                <path d="M 10 20 Q 100 65 190 20" fill="none" stroke="#38bdf8" strokeWidth="3" />
                                {/* Vectors pulling upwards to support paperclip */}
                                <line x1="60" y1="36" x2="60" y2="10" stroke="#10b981" strokeWidth="2" markerEnd="url(#g-arrow)" />
                                <line x1="140" y1="36" x2="140" y2="10" stroke="#10b981" strokeWidth="2" markerEnd="url(#g-arrow)" />
                                <text x="35" y="8" className="fill-emerald-400 text-[8px] font-mono">F_surface tension</text>
                                
                                {/* Paperclip cross section crossbars */}
                                <circle cx="100" cy="45" r="14" fill="#64748b" stroke="#475569" strokeWidth="2" />
                                <line x1="100" y1="45" x2="100" y2="75" stroke="#f43f5e" strokeWidth="2" markerEnd="url(#g-arrow-down)" />
                                <text x="110" y="72" className="fill-rose-400 text-[8px] font-mono">F_gravity</text>
                              </svg>
                            </div>
                            <div className="text-[10px] text-slate-300 font-mono leading-relaxed bg-[#060A0F] p-2.5 rounded-none border border-slate-800">
                              <strong>SYSTEM STATUS:</strong> Surface cohesive forces (73 mN/m) balance gravitational pull. Elastic skin integrity remains intact.
                            </div>
                          </div>
                        )}

                        {paperclipState === 'sinking' && (
                          <div className="text-center p-6 space-y-3">
                            <TrendingDown className="h-10 w-10 text-rose-500 mx-auto animate-bounce" />
                            <span className="text-xs text-rose-400 font-mono block">COLLAPSE DETECTED</span>
                            <p className="text-[11px] text-slate-400 font-serif leading-relaxed">Cohesive hydrogen networks broken. Net surface tension force fell below {`< 26`} mN/m. Gravity exceeds system holding threshold.</p>
                          </div>
                        )}

                        {paperclipState === 'sunk' && (
                          <div className="w-full text-center p-6 space-y-3">
                            <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
                            <span className="text-xs text-emerald-400 font-mono block font-bold">STATE DETECTED: SUNK</span>
                            <p className="text-[11px] text-slate-400 font-serif leading-relaxed">Steel paperclip settled on the beaker bottom. Surfactant soap molecules have saturated the liquid interface completely.</p>
                          </div>
                        )}
                        
                        {/* Define SVG Vector Markers */}
                        <svg className="w-0 h-0 absolute">
                          <defs>
                            <marker id="g-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto">
                              <path d="M 0 10 L 5 0 L 10 10 z" fill="#10b981" />
                            </marker>
                            <marker id="g-arrow-down" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto">
                              <path d="M 0 0 L 5 10 L 10 0 z" fill="#f43f5e" />
                            </marker>
                          </defs>
                        </svg>

                      </div>
                    </div>

                    <div className="pt-4 border-t border-editorial-border mt-4 flex items-center justify-between">
                      <span className="text-[10px] text-ink/50 font-mono font-bold">STAGE STATUS: VERIFIED</span>
                      <button
                        onClick={() => setActiveTab('report')}
                        className="text-xs text-accent-burgundy hover:text-accent-burgundy/80 font-bold font-serif flex items-center gap-1 group transition-all"
                      >
                        Enter Lab Report Notebook <ArrowRight className="h-3 w-3 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* LAB NOTEBOOK & CHART TAB */}
            {activeTab === 'report' && (
              <motion.div
                key="report-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* Visual Chart Card */}
                <div className="bg-paper p-6 rounded-none border border-editorial-border shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-editorial-border pb-4 mb-6 gap-3">
                    <div>
                      <h2 className="text-lg font-normal font-display text-ink flex items-center gap-2">
                        <ClipboardList className="h-5.5 w-5.5 text-accent-burgundy" />
                        Interactive Lab Notebook & Analytical Report
                      </h2>
                      <p className="text-xs text-ink/70 font-serif leading-relaxed mt-1">
                        Review logged trial counts, analyze averages, and complete the mandatory post-lab questions below.
                      </p>
                    </div>
                    
                    {/* Action buttons */}
                    <div className="flex items-center gap-2">
                      <button
                        id="btn-print"
                        onClick={triggerPrint}
                        className="bg-paper text-ink hover:bg-cream border border-editorial-border font-serif text-xs px-3.5 py-1.5 rounded-none flex items-center gap-1.5 transition-all shadow-2xs"
                        title="Print lab notebook records"
                      >
                        <Printer className="h-4 w-4" />
                        Print/Save PDF
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                    
                    {/* Data Records Summary */}
                    <div className="md:col-span-5 space-y-4">
                      <h3 className="text-xs font-bold font-mono text-ink/40 uppercase tracking-wider">
                        Experimental Summary Records
                      </h3>
                      
                      <div className="bg-cream/45 border border-editorial-border rounded-none p-4 space-y-3.5">
                        {/* DI Water Stat */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="w-3.5 h-3.5 rounded-full bg-accent-burgundy/85 border border-editorial-border" />
                            <span className="text-xs font-bold text-ink font-serif">Deionized Water</span>
                          </div>
                          <div className="text-right">
                            <div className="font-mono text-xs font-bold text-ink">
                              {averages.water.avg ? `${averages.water.avg} drops` : 'No Data'}
                            </div>
                            <span className="text-[9px] text-ink/50 font-mono">({averages.water.count} trials logged)</span>
                          </div>
                        </div>

                        {/* Soap Water Stat */}
                        <div className="flex items-center justify-between border-t border-editorial-border pt-3">
                          <div className="flex items-center gap-2">
                            <span className="w-3.5 h-3.5 rounded-full bg-accent-forest border border-editorial-border" />
                            <span className="text-xs font-bold text-ink font-serif">Water + Soap</span>
                          </div>
                          <div className="text-right">
                            <div className="font-mono text-xs font-bold text-ink">
                              {averages.soap.avg ? `${averages.soap.avg} drops` : 'No Data'}
                            </div>
                            <span className="text-[9px] text-ink/50 font-mono">({averages.soap.count} trials logged)</span>
                          </div>
                        </div>

                        {/* Alcohol Stat */}
                        <div className="flex items-center justify-between border-t border-editorial-border pt-3">
                          <div className="flex items-center gap-2">
                            <span className="w-3.5 h-3.5 rounded-full bg-[#C49B32] border border-editorial-border" />
                            <span className="text-xs font-bold text-ink font-serif">Isopropyl Alcohol</span>
                          </div>
                          <div className="text-right">
                            <div className="font-mono text-xs font-bold text-ink">
                              {averages.alcohol.avg ? `${averages.alcohol.avg} drops` : 'No Data'}
                            </div>
                            <span className="text-[9px] text-ink/50 font-mono">({averages.alcohol.count} trials logged)</span>
                          </div>
                        </div>
                      </div>

                      <div className="p-3.5 bg-cream rounded-none border border-editorial-border text-[11px] text-ink border-l-3 border-accent-burgundy leading-relaxed space-y-1 font-serif">
                        <strong className="block font-semibold text-accent-burgundy font-mono text-[9px] uppercase tracking-wider">💡 Instructor Note on Data Variance:</strong>
                        <p className="italic text-ink/80">
                          A slight deviation in drop count across trials is typical. Real-world laboratory error arises from variables such as copper surface micro-cleanliness, exact pipet vertical dispensing alignment, and drop formation rates.
                        </p>
                      </div>
                    </div>

                    {/* Custom SVG Bar Chart (7 Cols) */}
                    <div className="md:col-span-7 flex flex-col justify-between">
                      <div>
                        <h3 className="text-xs font-bold font-mono text-ink/40 uppercase tracking-wider mb-4">
                          Average Droplet Dome Volume (Drop Count Comparisons)
                        </h3>

                        {/* Custom Pure React SVG Chart */}
                        <div className="bg-paper border border-editorial-border rounded-none p-4 flex flex-col items-center justify-center shadow-3xs">
                          <svg className="w-full max-w-[400px] h-48" viewBox="0 0 320 200">
                            {/* Gridlines */}
                            <line x1="40" y1="30" x2="280" y2="30" className="stroke-editorial-border/60" strokeWidth="1" strokeDasharray="3 3" />
                            <line x1="40" y1="80" x2="280" y2="80" className="stroke-editorial-border/60" strokeWidth="1" strokeDasharray="3 3" />
                            <line x1="40" y1="130" x2="280" y2="130" className="stroke-editorial-border/60" strokeWidth="1" strokeDasharray="3 3" />
                            <line x1="40" y1="160" x2="280" y2="160" className="stroke-ink/40" strokeWidth="1.5" />

                            {/* Y Axis Labels */}
                            <text x="10" y="34" className="fill-ink/50 font-mono text-[9px]">30 drops</text>
                            <text x="10" y="84" className="fill-ink/50 font-mono text-[9px]">20 drops</text>
                            <text x="10" y="134" className="fill-ink/50 font-mono text-[9px]">10 drops</text>
                            <text x="15" y="164" className="fill-ink/50 font-mono text-[9px]">0</text>

                            {/* Bar 1 - Water */}
                            {averages.water.avg > 0 && (() => {
                              const barHeight = (averages.water.avg / 30) * 130;
                              return (
                                <g>
                                  <rect
                                    x="65"
                                    y={160 - barHeight}
                                    width="36"
                                    height={barHeight}
                                    className="fill-accent-burgundy/80 stroke-accent-burgundy"
                                    strokeWidth="1.5"
                                  />
                                  <text x="83" y={148 - barHeight} textAnchor="middle" className="fill-accent-burgundy font-mono font-bold text-[10px]">
                                    {averages.water.avg}
                                  </text>
                                </g>
                              );
                            })()}

                            {/* Bar 2 - Soap */}
                            {averages.soap.avg > 0 && (() => {
                              const barHeight = (averages.soap.avg / 30) * 130;
                              return (
                                <g>
                                  <rect
                                    x="142"
                                    y={160 - barHeight}
                                    width="36"
                                    height={barHeight}
                                    className="fill-accent-forest/80 stroke-accent-forest"
                                    strokeWidth="1.5"
                                  />
                                  <text x="160" y={148 - barHeight} textAnchor="middle" className="fill-accent-forest font-mono font-bold text-[10px]">
                                    {averages.soap.avg}
                                  </text>
                                </g>
                              );
                            })()}

                            {/* Bar 3 - Alcohol */}
                            {averages.alcohol.avg > 0 && (() => {
                              const barHeight = (averages.alcohol.avg / 30) * 130;
                              return (
                                <g>
                                  <rect
                                    x="219"
                                    y={160 - barHeight}
                                    width="36"
                                    height={barHeight}
                                    className="fill-[#C49B32]/80 stroke-[#C49B32]"
                                    strokeWidth="1.5"
                                  />
                                  <text x="237" y={148 - barHeight} textAnchor="middle" className="fill-[#C49B32] font-mono font-bold text-[10px]">
                                    {averages.alcohol.avg}
                                  </text>
                                </g>
                              );
                            })()}

                            {/* X Axis labels */}
                            <text x="83" y="176" textAnchor="middle" className="fill-ink/70 font-semibold font-serif text-[9.5px]">DI Water</text>
                            <text x="160" y="176" textAnchor="middle" className="fill-ink/70 font-semibold font-serif text-[9.5px]">Water+Soap</text>
                            <text x="237" y="176" textAnchor="middle" className="fill-ink/70 font-semibold font-serif text-[9.5px]">Isopropyl</text>
                          </svg>
                          <span className="text-[9.5px] text-ink/40 font-mono mt-1">Figure 1.1: Relative Drop Holding Capacities</span>
                        </div>
                      </div>
                    </div>

                  </div>
                </div>

                {/* Lab Questions Worksheet Section */}
                <div className="bg-paper p-6 rounded-none border border-editorial-border shadow-2xs space-y-6">
                  <div>
                    <h3 className="text-base font-normal font-display text-ink flex items-center gap-2 border-b border-editorial-border pb-3 mb-4">
                      <HelpCircle className="h-5 w-5 text-accent-burgundy" />
                      Post-Lab Analysis Questions (Graded Worksheet)
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {POST_LAB_QUESTIONS.map((q) => (
                        <div key={q.id} className="bg-cream/35 p-4 rounded-none border border-editorial-border flex flex-col justify-between">
                          <div>
                            <span className="font-mono text-[9px] uppercase tracking-wider text-ink/40 block mb-1">
                              Analysis Question {q.id === 'pl-1' ? 'A' : 'B'}
                            </span>
                            <h4 className="text-xs font-bold text-ink leading-normal mb-3 font-serif">
                              {q.question}
                            </h4>
                            
                            <div className="space-y-2">
                              {q.options.map((opt, oIdx) => (
                                <button
                                  key={oIdx}
                                  onClick={() => {
                                    if (showPostLabFeedback) return;
                                    setPostLabSelections(prev => ({ ...prev, [q.id]: oIdx }));
                                  }}
                                  className={`w-full p-2.5 text-left text-xs rounded-none border transition-all ${
                                    postLabSelections[q.id] === oIdx
                                      ? 'bg-cream border-accent-burgundy text-ink font-semibold'
                                      : 'bg-paper border-editorial-border hover:bg-cream/45 text-ink/80'
                                  }`}
                                >
                                  <div className="flex gap-2">
                                    <span className="font-mono font-bold text-ink/40">{String.fromCharCode(65 + oIdx)}.</span>
                                    <span className="font-serif">{opt}</span>
                                  </div>
                                </button>
                              ))}
                            </div>
                          </div>

                          {showPostLabFeedback && (
                            <div className={`mt-3 p-3 rounded-none text-[11px] leading-relaxed border font-serif ${
                              postLabSelections[q.id] === q.correctIndex
                                ? 'bg-emerald-50/50 text-accent-forest border-accent-forest/30'
                                : 'bg-rose-50/50 text-accent-burgundy border-accent-burgundy/30'
                            }`}>
                              <strong className="block mb-0.5 font-sans uppercase font-bold text-[9px] tracking-wider">
                                {postLabSelections[q.id] === q.correctIndex ? '✓ Correct Answer' : '✗ Incorrect choice'}
                              </strong>
                              {q.explanation}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Essay Reflexive Question */}
                  <div className="space-y-4 pt-4 border-t border-editorial-border">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label htmlFor="essay-box-1" className="text-xs font-bold text-ink block font-serif">
                          Reflection 1: Discuss the error factors in your virtual penny trials and how they differ from a wet bench wet lab.
                        </label>
                        <textarea
                          id="essay-box-1"
                          rows={3}
                          value={essayAnswer}
                          onChange={(e) => setEssayAnswer(e.target.value)}
                          placeholder="Type your scientific reflection notes..."
                          className="w-full text-xs p-3 border border-editorial-border rounded-none focus:outline-hidden focus:ring-1 focus:ring-accent-burgundy bg-cream/35 text-ink font-serif"
                        />
                      </div>

                      <div className="space-y-2">
                        <label htmlFor="essay-box-2" className="text-xs font-bold text-ink block font-serif">
                          Reflection 2: Draw a comparison between Isopropyl Alcohol and Soap Water. Both have lower tension than pure water, but why is their chemistry different?
                        </label>
                        <textarea
                          id="essay-box-2"
                          rows={3}
                          value={essayAnswer2}
                          onChange={(e) => setEssayAnswer2(e.target.value)}
                          placeholder="Type your chemical mechanism discussion..."
                          className="w-full text-xs p-3 border border-editorial-border rounded-none focus:outline-hidden focus:ring-1 focus:ring-accent-burgundy bg-cream/35 text-ink font-serif"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Worksheet Submitting Controls */}
                  <div className="pt-6 border-t border-editorial-border flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="text-xs text-ink/60 font-serif leading-normal">
                      {!showPostLabFeedback ? (
                        <span>You can check answers and lock your score. This will commit your lab grades into the printable certificate file.</span>
                      ) : (
                        <span className="text-accent-burgundy font-semibold">Worksheet is validated! Post-Lab Score: <strong>{postLabScore}/2</strong></span>
                      )}
                    </div>

                    <div className="flex gap-2">
                      {!showPostLabFeedback && (
                        <button
                          id="btn-check-worksheet"
                          onClick={() => setShowPostLabFeedback(true)}
                          className="px-4 py-2 bg-accent-burgundy hover:bg-accent-burgundy/90 text-paper font-bold font-serif text-xs rounded-none transition-all"
                        >
                          Check & Lock Answers
                        </button>
                      )}

                      <button
                        id="btn-submit-report"
                        onClick={() => setIsReportSubmitted(true)}
                        disabled={isReportSubmitted}
                        className={`px-5 py-2 rounded-none text-xs font-bold flex items-center gap-1.5 transition-all border ${
                          isReportSubmitted
                            ? 'bg-cream text-ink/35 border-editorial-border cursor-not-allowed font-serif'
                            : 'bg-ink hover:bg-ink/90 text-paper border-ink font-serif'
                        }`}
                      >
                        <FileCheck className="h-4 w-4" />
                        {isReportSubmitted ? 'Lab Report Submitted' : 'Sign & Submit Lab Report'}
                      </button>
                    </div>
                  </div>

                </div>

                {/* Interactive Dynamic Certificate Section */}
                {isReportSubmitted && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-paper p-8 rounded-none border-4 border-double border-editorial-border text-ink text-center space-y-4 relative overflow-hidden shadow-xs"
                  >
                    <div className="flex justify-center">
                      <div className="bg-cream p-2.5 border border-editorial-border">
                        <Award className="h-8 w-8 text-accent-burgundy" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <span className="font-mono text-accent-burgundy text-xs font-bold uppercase tracking-widest">Verification of Competency</span>
                      <h3 className="text-xl font-normal font-display text-ink uppercase tracking-wide">Interactive Lab Certificate</h3>
                    </div>
                    <p className="max-w-md mx-auto text-xs text-ink/80 leading-relaxed font-serif">
                      This digital record confirms that <strong className="text-accent-burgundy font-semibold">{studentName}</strong> has completed the virtual wet bench trials for intermolecular forces. Completed {pennyTrials.length} trials and compiled detailed molecular surface tension analysis.
                    </p>
                    <div className="pt-3 border-t border-editorial-border max-w-sm mx-auto grid grid-cols-2 gap-4 text-[10px] font-mono text-ink/55">
                      <div>
                        <span>Student Signature:</span>
                        <div className="text-ink italic mt-1 font-serif text-sm border-b border-editorial-border/60 pb-1 max-w-[120px] mx-auto">{studentName}</div>
                      </div>
                      <div>
                        <span>Institution Code:</span>
                        <div className="text-accent-burgundy mt-1.5 font-bold">ST-2026-CH</div>
                      </div>
                    </div>
                  </motion.div>
                )}

              </motion.div>
            )}

            {/* CONCEPTUAL LAB QUIZ TAB */}
            {activeTab === 'quiz' && (
              <motion.div
                key="quiz-tab"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.25 }}
                className="max-w-2xl mx-auto space-y-6"
              >
                {!quizFinished ? (
                  <div className="bg-paper p-6 rounded-none border border-editorial-border shadow-2xs space-y-6">
                    {/* Quiz Progress header */}
                    <div className="flex items-center justify-between border-b border-editorial-border pb-3">
                      <div className="flex items-center gap-1.5">
                        <Award className="h-5 w-5 text-accent-burgundy animate-pulse" />
                        <h3 className="text-sm font-normal font-display text-ink">
                          Active Quiz Module
                        </h3>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-ink/70 uppercase bg-cream px-2.5 py-1 rounded-none border border-editorial-border">
                        Question {currentQuizIdx + 1} of {QUIZ_QUESTIONS.length}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-cream h-1.5 rounded-none overflow-hidden border border-editorial-border">
                      <div 
                        className="bg-accent-burgundy h-full transition-all duration-300"
                        style={{ width: `${((currentQuizIdx) / QUIZ_QUESTIONS.length) * 100}%` }}
                      />
                    </div>

                    {/* Active Question Title */}
                    <div className="space-y-4">
                      <h4 id="quiz-question-title" className="text-sm font-bold text-ink font-serif leading-normal">
                        {QUIZ_QUESTIONS[currentQuizIdx].question}
                      </h4>

                      {/* Options Grid */}
                      <div className="space-y-2.5">
                        {QUIZ_QUESTIONS[currentQuizIdx].options.map((opt, oIdx) => {
                          const isSelected = selectedQuizOpt === oIdx;
                          const isCorrect = QUIZ_QUESTIONS[currentQuizIdx].correctIndex === oIdx;
                          
                          let optStyle = 'border-editorial-border bg-paper hover:bg-cream/45 text-ink/85 font-serif rounded-none';
                          if (isSelected) {
                            optStyle = 'border-accent-burgundy bg-cream text-ink font-bold font-serif rounded-none';
                          }
                          
                          if (hasCheckedQuizOpt) {
                            if (isCorrect) {
                              optStyle = 'border-accent-forest bg-emerald-50/50 text-accent-forest font-bold font-serif rounded-none';
                            } else if (isSelected) {
                              optStyle = 'border-accent-burgundy bg-rose-50/50 text-accent-burgundy font-bold font-serif rounded-none';
                            } else {
                              optStyle = 'border-editorial-border bg-cream/10 text-ink/35 cursor-not-allowed font-serif rounded-none';
                            }
                          }

                          return (
                            <button
                              key={oIdx}
                              onClick={() => handleQuizAnswer(oIdx)}
                              disabled={hasCheckedQuizOpt}
                              className={`w-full p-3.5 text-left text-xs rounded-none border transition-all flex gap-3 ${optStyle}`}
                            >
                              <span className="font-mono font-bold text-ink/40">{String.fromCharCode(65 + oIdx)}.</span>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quiz Feedback panel */}
                    {hasCheckedQuizOpt && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-4 rounded-none border text-xs leading-relaxed space-y-1 font-serif ${
                          selectedQuizOpt === QUIZ_QUESTIONS[currentQuizIdx].correctIndex
                            ? 'bg-emerald-50/50 text-accent-forest border-accent-forest/30'
                            : 'bg-rose-50/50 text-accent-burgundy border-accent-burgundy/30'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 font-bold mb-1">
                          {selectedQuizOpt === QUIZ_QUESTIONS[currentQuizIdx].correctIndex ? (
                            <>
                              <CheckCircle2 className="h-4 w-4 text-accent-forest" />
                              <span className="font-sans uppercase text-[9px] tracking-wider font-bold">Excellent! Correct Choice</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4 text-accent-burgundy" />
                              <span className="font-sans uppercase text-[9px] tracking-wider font-bold">Concept Explanation</span>
                            </>
                          )}
                        </div>
                        <p>{QUIZ_QUESTIONS[currentQuizIdx].explanation}</p>
                      </motion.div>
                    )}

                    {/* Quiz Action Control */}
                    <div className="flex justify-end pt-4 border-t border-editorial-border">
                      {!hasCheckedQuizOpt ? (
                        <button
                          id="btn-quiz-check"
                          onClick={checkQuizAnswer}
                          disabled={selectedQuizOpt === null}
                          className={`px-5 py-2.5 rounded-none text-xs font-bold font-serif flex items-center gap-1.5 transition-all ${
                            selectedQuizOpt !== null
                              ? 'bg-accent-burgundy hover:bg-accent-burgundy/90 text-paper'
                              : 'bg-cream text-ink/40 border border-editorial-border cursor-not-allowed'
                          }`}
                        >
                          Check Answer
                        </button>
                      ) : (
                        <button
                          id="btn-quiz-next"
                          onClick={handleNextQuizQuestion}
                          className="px-5 py-2.5 bg-ink hover:bg-ink/90 text-paper text-xs font-bold rounded-none flex items-center gap-1 transition-all font-serif"
                        >
                          {currentQuizIdx < QUIZ_QUESTIONS.length - 1 ? (
                            <>
                              Next Question <ChevronRight className="h-4 w-4" />
                            </>
                          ) : (
                            'View Results'
                          )}
                        </button>
                      )}
                    </div>

                  </div>
                ) : (
                  // Quiz Score screen
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-paper p-8 rounded-none border border-editorial-border shadow-xs text-center space-y-6"
                  >
                    <div className="flex justify-center">
                      <div className="bg-cream p-4 border border-editorial-border">
                        <Award className="h-12 w-12 text-accent-burgundy animate-pulse" />
                      </div>
                    </div>
                    
                    <div className="space-y-1.5">
                      <h3 className="text-xl font-normal font-display text-ink uppercase tracking-wide">
                        Quiz Challenge Completed!
                      </h3>
                      <p className="text-xs text-ink/70 font-serif">
                        You have finished the conceptual assessment for intermolecular surface dynamics.
                      </p>
                    </div>

                    <div className="max-w-xs mx-auto bg-cream border border-editorial-border p-6 rounded-none space-y-2">
                      <span className="font-mono text-[10px] text-ink/40 uppercase tracking-widest block">Your Score</span>
                      <div className="font-mono text-4xl font-bold text-ink">
                        {quizScore} <span className="text-xl text-ink/40">/ {QUIZ_QUESTIONS.length}</span>
                      </div>
                      <span className="text-xs font-bold text-accent-burgundy font-serif block">
                        {quizScore === QUIZ_QUESTIONS.length 
                          ? 'Perfect Grade! Top Chemistry Honors' 
                          : quizScore >= 3 
                          ? 'Pass mark achieved' 
                          : 'Review principles & try again'}
                      </span>
                    </div>

                    <div className="pt-4 flex justify-center gap-3">
                      <button
                        onClick={resetQuiz}
                        className="px-4 py-2 bg-paper hover:bg-cream text-ink rounded-none border border-editorial-border font-serif text-xs transition-all"
                      >
                        Retry Quiz
                      </button>
                      
                      <button
                        onClick={() => setActiveTab('theory')}
                        className="px-4 py-2 bg-accent-burgundy hover:bg-accent-burgundy/90 text-paper font-bold font-serif text-xs rounded-none transition-all"
                      >
                        Re-read Theory Guide
                      </button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

          </AnimatePresence>
        </main>

      </div>

      {/* FOOTER - Minimal, elegant credit lines without larping/clutter */}
      <footer className="mt-auto bg-cream border-t border-editorial-border py-6 px-4 text-center text-xs text-ink/75">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-semibold text-ink font-display">Surface Tension Laboratory &copy; 2026</p>
            <p className="text-[11px] text-ink/65 font-serif mt-0.5">Designed for high school and general undergraduate physical chemistry labs.</p>
          </div>
          <div className="flex gap-4 text-[11px] font-mono text-ink/55">
            <span>Course: GenChem 101-Lab</span>
            <span>Instructors Module: ST-VIRT</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
