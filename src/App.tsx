import React, { useState, useEffect, useRef } from 'react';
import {
  Truck,
  FileText,
  LayoutDashboard,
  Settings,
  Layers,
  Search,
  Send,
  Calendar,
  MapPin,
  User,
  Phone,
  Mail,
  Compass,
  DollarSign,
  Menu,
  X,
  CheckCircle,
  Clock,
  ArrowRight,
  Lock,
  Plus,
  Trash2,
  Edit,
  Shield,
  Percent,
  Activity,
  Check,
  Package,
  Thermometer,
  ExternalLink,
  ChevronRight,
  RefreshCw,
  Eye,
  Settings2,
  Share2
} from 'lucide-react';
import { LogisticsSettings, VehicleType, ClientCase, InboundInquiry, ServiceDetail } from './types';
import {
  INITIAL_SETTINGS,
  INITIAL_VEHICLES,
  INITIAL_SERVICES,
  INITIAL_CASES,
  INITIAL_INQUIRIES
} from './initialData';

export default function App() {
  // Load States from LocalStorage or fallback to Seeds
  const [settings, setSettings] = useState<LogisticsSettings>(() => {
    const saved = localStorage.getItem('yn_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Force update to new contact details if outdated
        if (
          !parsed.contactAddress?.includes('김해시') || 
          parsed.contactPhone !== INITIAL_SETTINGS.contactPhone || 
          parsed.contactEmail !== INITIAL_SETTINGS.contactEmail
        ) {
          parsed.contactAddress = INITIAL_SETTINGS.contactAddress;
          parsed.contactPhone = INITIAL_SETTINGS.contactPhone;
          parsed.contactEmail = INITIAL_SETTINGS.contactEmail;
          localStorage.setItem('yn_settings', JSON.stringify(parsed));
        }
        return parsed;
      } catch (e) {
        return INITIAL_SETTINGS;
      }
    }
    return INITIAL_SETTINGS;
  });

  const [vehicles, setVehicles] = useState<VehicleType[]>(() => {
    const saved = localStorage.getItem('yn_vehicles');
    return saved ? JSON.parse(saved) : INITIAL_VEHICLES;
  });

  const [services] = useState<ServiceDetail[]>(INITIAL_SERVICES);

  const [cases, setCases] = useState<ClientCase[]>(() => {
    const saved = localStorage.getItem('yn_cases');
    return saved ? JSON.parse(saved) : INITIAL_CASES;
  });

  const [inquiries, setInquiries] = useState<InboundInquiry[]>(() => {
    const saved = localStorage.getItem('yn_inquiries');
    return saved ? JSON.parse(saved) : INITIAL_INQUIRIES;
  });

  // Navigation State
  const [activeTab, setActiveTab] = useState<'main' | 'admin'>('main');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Admin Security
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [pinError, setPinError] = useState('');

  // Rate Estimator interactive state
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>(
    INITIAL_VEHICLES[2]?.id || INITIAL_VEHICLES[0]?.id || ''
  );
  const [distance, setDistance] = useState<number>(120);
  const [options, setOptions] = useState({
    weatherSnow: false,
    liftGate: false,
    coldChain: false,
    expressUrgent: false
  });

  // Booking details modal/forms attached to the calculated estimate
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingName, setBookingName] = useState('');
  const [bookingPhone, setBookingPhone] = useState('');
  const [bookingEmail, setBookingEmail] = useState('');
  const [bookingMessage, setBookingMessage] = useState('');

  // Core General Inquiry states
  const [generalContactName, setGeneralContactName] = useState('');
  const [generalContactPhone, setGeneralContactPhone] = useState('');
  const [generalContactEmail, setGeneralContactEmail] = useState('');
  const [generalContactServiceType, setGeneralContactServiceType] = useState('3PL 통합 물류 아웃소싱');
  const [generalContactMessage, setGeneralContactMessage] = useState('');

  // Live Tracking Simulator active states
  const [trackingIndex, setTrackingIndex] = useState<number>(0);
  const [isSimulatingTracking, setIsSimulatingTracking] = useState(true);
  const [selectedTrackingInquiryId, setSelectedTrackingInquiryId] = useState<string>('inq_1');

  // New CMS portfolio state
  const [newCaseTitle, setNewCaseTitle] = useState('');
  const [newCaseClient, setNewCaseClient] = useState('');
  const [newCaseCategory, setNewCaseCategory] = useState<'3PL' | 'FTL' | 'ColdChain' | 'Container'>('3PL');
  const [newCaseYear, setNewCaseYear] = useState('2026');
  const [newCaseLocation, setNewCaseLocation] = useState('');
  const [newCaseDescription, setNewCaseDescription] = useState('');
  const [newCaseImage, setNewCaseImage] = useState('https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=800');

  // Custom Notifications / Toasts
  const [toasts, setToasts] = useState<{ id: string; message: string; type: 'success' | 'info' | 'error' }[]>([]);

  // Active Admin Sub-tab
  const [adminSubTab, setAdminSubTab] = useState<'design' | 'vehicles' | 'crm' | 'cases' | 'seo'>('design');

  // Show Sitemap Modal
  const [isSitemapModalOpen, setIsSitemapModalOpen] = useState(false);

  // Sync to LocalStorage whenever changes happen
  useEffect(() => {
    localStorage.setItem('yn_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('yn_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    localStorage.setItem('yn_cases', JSON.stringify(cases));
  }, [cases]);

  useEffect(() => {
    localStorage.setItem('yn_inquiries', JSON.stringify(inquiries));
  }, [inquiries]);

  // Live tracking simulator tick
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSimulatingTracking) {
      interval = setInterval(() => {
        setTrackingIndex((prev) => (prev + 1) % 5);
      }, 5000);
    }
    return () => clearInterval(interval);
  }, [isSimulatingTracking]);

  // Toast helper
  const triggerToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Accent style mapping resolver
  const getAccentColorStyle = () => {
    switch (settings.accentColor) {
      case 'gold':
        return {
          text: 'text-amber-400',
          textHover: 'hover:text-amber-300',
          bg: 'bg-amber-500',
          bgHover: 'hover:bg-amber-400',
          border: 'border-amber-500/30',
          borderAccent: 'border-amber-400',
          gradient: 'from-amber-600 to-amber-400',
          accentBadge: 'bg-amber-950/80 text-amber-300 border-amber-500/20',
          focusRing: 'focus:ring-amber-500',
        };
      case 'blue':
        return {
          text: 'text-sky-400',
          textHover: 'hover:text-sky-300',
          bg: 'bg-sky-500',
          bgHover: 'hover:bg-sky-400',
          border: 'border-sky-500/30',
          borderAccent: 'border-sky-400',
          gradient: 'from-sky-600 to-sky-400',
          accentBadge: 'bg-sky-950/80 text-sky-300 border-sky-500/20',
          focusRing: 'focus:ring-sky-500',
        };
      case 'emerald':
        return {
          text: 'text-emerald-400',
          textHover: 'hover:text-emerald-300',
          bg: 'bg-emerald-500',
          bgHover: 'hover:bg-emerald-400',
          border: 'border-emerald-500/30',
          borderAccent: 'border-emerald-400',
          gradient: 'from-emerald-600 to-emerald-400',
          accentBadge: 'bg-emerald-950/80 text-emerald-300 border-emerald-500/20',
          focusRing: 'focus:ring-emerald-500',
        };
      case 'white':
      default:
        return {
          text: 'text-white',
          textHover: 'hover:text-gray-200',
          bg: 'bg-white text-black',
          bgHover: 'hover:bg-gray-100',
          border: 'border-white/30',
          borderAccent: 'border-white',
          gradient: 'from-zinc-100 to-zinc-400',
          accentBadge: 'bg-zinc-900 text-zinc-100 border-zinc-800',
          focusRing: 'focus:ring-white',
        };
    }
  };

  const accent = getAccentColorStyle();

  // Typography class resolver
  const getTypographyFont = () => {
    return settings.fontPreset === 'serif' ? 'font-serif' : 'font-sans';
  };

  // Instant Quote Calculation Logic
  const getCalculatedRate = () => {
    const activeVehicle = vehicles.find((v) => v.id === selectedVehicleId);
    if (!activeVehicle) return 0;

    let cost = activeVehicle.baseCost + (distance * activeVehicle.perKmCost * (settings.baseRatePerKm / 2200));

    // Options markup calculations
    if (options.weatherSnow) cost *= 1.1; // 10% premium
    if (options.liftGate) cost += 50000; // Flat equipment fee
    if (options.coldChain) cost *= 1.15; // 15% refrigerated charge
    if (options.expressUrgent) cost += 80000; // Priority charge

    return Math.round(cost);
  };

  // Submit calculated estimate to inquiry log
  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingName || !bookingPhone) {
      triggerToast('성함과 연락처를 모두 기입해 주세요.', 'error');
      return;
    }

    const matchedVehicle = vehicles.find((v) => v.id === selectedVehicleId);

    const newInquiry: InboundInquiry = {
      id: `inq_${Date.now()}`,
      name: bookingName,
      phone: bookingPhone,
      email: bookingEmail || '미지정',
      serviceType: '실시간 견적 연계 배차',
      vehicleType: matchedVehicle ? `${matchedVehicle.name} (${matchedVehicle.tonnage})` : '미선택',
      distanceKm: distance,
      estimatedCost: getCalculatedRate(),
      message: bookingMessage || '견적기 통한 간편 운송 신청 건',
      createdAt: new Date().toISOString(),
      status: 'pending'
    };

    setInquiries((prev) => [newInquiry, ...prev]);
    setIsBookingModalOpen(false);
    triggerToast('배차 요청서가 성공적으로 접수되었습니다! 담당자가 정밀 검토 후 유선 연락드리겠습니다.', 'success');

    // Reset fields
    setBookingName('');
    setBookingPhone('');
    setBookingEmail('');
    setBookingMessage('');
  };

  // Submit manual contact form (Services)
  const handleGeneralContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!generalContactName || !generalContactPhone) {
      triggerToast('성함과 연락처를 입력해 주세요.', 'error');
      return;
    }

    const newInquiry: InboundInquiry = {
      id: `inq_manual_${Date.now()}`,
      name: generalContactName,
      phone: generalContactPhone,
      email: generalContactEmail || '미지정',
      serviceType: generalContactServiceType,
      vehicleType: '종합 컨설팅 의뢰',
      distanceKm: 0,
      estimatedCost: 0,
      message: generalContactMessage || '일반 문의 요청',
      createdAt: new Date().toISOString(),
      status: 'pending'
    };

    setInquiries((prev) => [newInquiry, ...prev]);
    triggerToast('상담 및 배차 의뢰가 정상 접수되었습니다. (영남로직스 대시보드 CRM에서 즉시 확인 가능)', 'success');

    // Reset fields
    setGeneralContactName('');
    setGeneralContactPhone('');
    setGeneralContactEmail('');
    setGeneralContactMessage('');
  };

  // Admin authenticate
  const handleAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPin === '1234') {
      setIsAdminAuthenticated(true);
      setPinError('');
      triggerToast('관리자 인증에 성공했습니다.', 'success');
    } else {
      setPinError('틀린 비밀번호입니다. (힌트: 1234)');
    }
  };

  // Delete Client Case (Portfolio)
  const handleDeleteCase = (id: string) => {
    setCases((prev) => prev.filter((c) => c.id !== id));
    triggerToast('포트폴리오 우수 사례가 제외되었습니다.', 'info');
  };

  // Add Client Case
  const handleAddCase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCaseTitle || !newCaseClient || !newCaseLocation) {
      triggerToast('필수 폼 값을 전부 기입해 주세요.', 'error');
      return;
    }

    const newCase: ClientCase = {
      id: `case_${Date.now()}`,
      title: newCaseTitle,
      client: newCaseClient,
      category: newCaseCategory,
      year: newCaseYear,
      location: newCaseLocation,
      description: newCaseDescription || '해당 물류 지원이 무사 완료되었습니다.',
      imageUrl: newCaseImage
    };

    setCases((prev) => [...prev, newCase]);
    triggerToast('신규 수송 사례 포트폴리오가 등록되었습니다.', 'success');

    // reset fields
    setNewCaseTitle('');
    setNewCaseClient('');
    setNewCaseLocation('');
    setNewCaseDescription('');
  };

  const updateInquiryStatus = (id: string, newStatus: InboundInquiry['status']) => {
    setInquiries((prev) =>
      prev.map((inq) => (inq.id === id ? { ...inq, status: newStatus } : inq))
    );
    triggerToast(`운송 상태가 "${newStatus}"로 업데이트되었습니다.`, 'success');
  };

  const deleteInquiry = (id: string) => {
    setInquiries((prev) => prev.filter((inq) => inq.id !== id));
    triggerToast('배차 문의 데이터가 무사 삭제되었습니다.', 'info');
  };

  const handleResetToDefault = () => {
    if (window.confirm('모든 커스터마이징 설정을 최초 제공된 영남로직스 디폴트로 환원하시겠습니까?')) {
      localStorage.removeItem('yn_settings');
      localStorage.removeItem('yn_vehicles');
      localStorage.removeItem('yn_cases');
      localStorage.removeItem('yn_inquiries');
      setSettings(INITIAL_SETTINGS);
      setVehicles(INITIAL_VEHICLES);
      setCases(INITIAL_CASES);
      setInquiries(INITIAL_INQUIRIES);
      triggerToast('모든 설정이 프리미엄 디폴트로 원복되었습니다.', 'info');
    }
  };

  // Active tracking order calculations
  const trackingInquiry = inquiries.find((i) => i.id === selectedTrackingInquiryId) || inquiries[0];

  const stepsList = [
    { label: '배차 신청 접수', desc: '고객 견적 및 전산 오더 발급 완료' },
    { label: '소속 차주 배정', desc: '영남 공조 최적 정규 기사 매칭' },
    { label: '출발지 상차 완료', desc: '정시 상차 및 IoT 트래커 가동' },
    { label: '고속 간선 이동', desc: 'GPS 최적 노선 실시간 모니터링' },
    { label: '인계 하차 완료', desc: '안전 인수인계 완료 및 회수' }
  ];

  return (
    <div className={`min-h-screen ${getTypographyFont()} text-neutral-100 antialiased bg-[#141416] select-none transition-all duration-300`}>
      
      {/* Dynamic SEO Meta Header Injector Simulated Indicator */}
      <div className="bg-neutral-900 border-b border-neutral-800 text-[11px] px-4 py-1.5 flex justify-between items-center text-neutral-400 gap-2">
        <div className="flex items-center gap-2 overflow-hidden truncate">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block flex-shrink-0"></span>
          <span className="font-mono text-neutral-300">SEO ACTIVE:</span>
          <span className="truncate">"{settings.seoTitle}" | {settings.seoDescription}</span>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <button
            onClick={() => setIsSitemapModalOpen(true)}
            className="text-white hover:underline hover:text-amber-400 cursor-pointer flex items-center gap-1"
          >
            <Compass className="w-3 h-3" />
            <span>XML 사이트맵 & 메타태그 생성기</span>
          </button>
        </div>
      </div>

      {/* Floating Alert/Toast Containers */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 max-w-sm w-full">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`p-4 rounded-lg shadow-xl border glass-panel transition-all duration-500 transform translate-y-0 flex items-start gap-3`}
          >
            {toast.type === 'success' ? (
              <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
            ) : toast.type === 'error' ? (
              <X className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            ) : (
              <Activity className="w-5 h-5 text-cyan-400 flex-shrink-0 mt-0.5" />
            )}
            <div className="flex-1">
              <p className="text-xs text-neutral-300 font-medium leading-relaxed">{toast.message}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Modern Luxury Navigation Header */}
      <header className="sticky top-0 z-40 bg-[#141416]/95 backdrop-blur-md border-b border-neutral-900 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group">
            <div className={`p-2.5 rounded-lg bg-[#1a1a1e] border ${accent.border} flex items-center justify-center transition-transform duration-300 group-hover:scale-105 shadow-[0_0_15px_rgba(255,255,255,0.03)]`}>
              <Truck className={`w-5.5 h-5.5 ${accent.text}`} />
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-black tracking-tight font-sans block text-white group-hover:text-amber-400 transition-all duration-300">
                {settings.agencyName.includes('(') ? (
                  <>
                    <span className="font-sans font-black">{settings.agencyName.split('(')[0].trim()}</span>{' '}
                    <span className="text-xs font-mono font-medium text-neutral-400 tracking-wider block sm:inline">
                      {settings.agencyName.split('(')[1].replace(')', '').trim().toUpperCase()}
                    </span>
                  </>
                ) : (
                  settings.agencyName
                )}
              </span>
            </div>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <a href="#about" className="text-sm font-medium text-neutral-400 hover:text-white transition-colors relative group py-2">
              <span>회사소개</span>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-neutral-100 group-hover:w-full transition-all duration-300"></span>
            </a>
            <a href="#location" className="text-sm font-medium text-neutral-400 hover:text-white transition-colors relative group py-2">
              <span>회사약도</span>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-neutral-100 group-hover:w-full transition-all duration-300"></span>
            </a>
            <a href="#contact" className="text-sm font-medium text-neutral-400 hover:text-white transition-colors relative group py-2">
              <span>견적문의</span>
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-neutral-100 group-hover:w-full transition-all duration-300"></span>
            </a>
          </nav>

          {/* Admin Switcher & Mobile Menu Trigger */}
          <div className="flex items-center gap-3">
            {activeTab === 'main' ? (
              <button
                onClick={() => {
                  setActiveTab('admin');
                  setIsMobileMenuOpen(false);
                }}
                className={`hidden sm:flex items-center gap-2 text-xs font-mono uppercase tracking-wider px-4 py-2.5 rounded-md border ${accent.border} bg-neutral-950 text-neutral-300 hover:text-white hover:bg-neutral-900 hover:border-neutral-700 shadow-[0_0_15px_rgba(255,255,255,0.01)] hover:shadow-[0_0_20px_rgba(255,255,255,0.04)] active:scale-95 transition-all`}
              >
                <LayoutDashboard className="w-4 h-4 text-neutral-400" />
                <span>관리자 CMS 대시보드</span>
              </button>
            ) : (
              <button
                onClick={() => setActiveTab('main')}
                className="hidden sm:flex items-center gap-2 text-xs font-mono uppercase tracking-wider px-4 py-2.5 rounded-md bg-white text-black hover:bg-neutral-200 active:scale-95 transition-all"
              >
                <Eye className="w-4 h-4" />
                <span className="font-sans font-semibold">홈페이지 미리보기</span>
              </button>
            )}

            {/* Mobile Nav Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-neutral-400 hover:text-white md:hidden"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

         {/* Mobile Navigation Panel */}
        {isMobileMenuOpen && (
          <div className="md:hidden glass-panel border-t border-neutral-900 px-4 pt-4 pb-6 space-y-4">
            <a
              href="#about"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-base font-medium text-neutral-400 hover:text-white py-1"
            >
              회사소개
            </a>
            <a
              href="#location"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-base font-medium text-neutral-400 hover:text-white py-1"
            >
              회사약도
            </a>
            <a
              href="#contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="block text-base font-medium text-neutral-400 hover:text-white py-1"
            >
              견적문의
            </a>
            <hr className="border-neutral-900 my-2" />
            {activeTab === 'main' ? (
              <button
                onClick={() => {
                  setActiveTab('admin');
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-center gap-2 text-sm font-mono uppercase tracking-wider py-2.5 rounded bg-neutral-900 border ${accent.border} text-white`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>관리자 CMS 대시보드</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setActiveTab('main');
                  setIsMobileMenuOpen(false);
                }}
                className="w-full flex items-center justify-center gap-2 text-sm font-sans font-semibold py-2.5 rounded bg-white text-black"
              >
                <Eye className="w-4 h-4" />
                <span>홈페이지 메인화면</span>
              </button>
            )}
          </div>
        )}
      </header>

      {activeTab === 'main' ? (
        /* ==================== HOME PAGE VIEW ==================== */
        <main className="fade-in relative">
          {/* Subtle elegant background cargo truck image */}
          <div className="absolute inset-0 pointer-events-none z-0">
            <div 
              className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=1600')] bg-cover bg-center opacity-[0.045] mix-blend-lighten filter grayscale contrast-125"
              style={{ backgroundAttachment: 'fixed' }}
            ></div>
            <div className="absolute inset-0 bg-gradient-to-b from-[#141416]/80 via-transparent to-[#141416]"></div>
          </div>

          {/* About & Philosophy Section */}
          <section id="about" className="py-24 px-4 border-t border-neutral-900 bg-[#141416]">
            <div className="max-w-7xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-5 space-y-6">
                  <span className={`text-xs inline-block font-bold tracking-widest uppercase font-mono ${accent.text}`}>
                    WHO WE ARE & VISION
                  </span>
                  <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-tight drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
                    {settings.aboutTitle}
                  </h2>
                  <p className="text-neutral-100 text-sm sm:text-base leading-relaxed font-normal">
                    {settings.aboutText}
                  </p>

                  {/* Core Strengths Points */}
                  <div className="space-y-5 pt-2">
                    <div className="flex gap-3">
                      <div className="text-neutral-400 font-mono text-sm pt-0.5 font-bold">01</div>
                      <div>
                        <h4 className="text-sm font-bold text-neutral-100">차별화된 물류 전문성과 노하우</h4>
                        <p className="text-neutral-300 text-xs sm:text-sm mt-1 leading-relaxed">
                          수년간 다져진 필드 경험과 연계 배차 노하우를 바탕으로, 기업 화주 맞춤 최적화 배송 루트를 조율합니다.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <div className="text-neutral-400 font-mono text-sm pt-0.5 font-bold">02</div>
                      <div>
                        <h4 className="text-sm font-bold text-neutral-100">중량확대/일반화물 안전책임운송제</h4>
                        <p className="text-neutral-300 text-xs sm:text-sm mt-1 leading-relaxed">
                          중량확대화물 및 예민한 정밀 부품, 일반화물까지 전 영역에 전담 가이드와 엄격한 통제 시스템을 가동합니다.
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <div className="text-neutral-400 font-mono text-sm pt-0.5 font-bold">03</div>
                      <div>
                        <h4 className="text-sm font-bold text-neutral-100">체계적이고 효율적인 기업 경영</h4>
                        <p className="text-neutral-300 text-xs sm:text-sm mt-1 leading-relaxed">
                          체계적이고 투명한 원가 구조, 신속한 소통 채널을 구축하여 최상의 비즈니스 만족을 실현합니다.
                        </p>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Decorative dynamic wireframe image placeholder (Highly Minimal and Technical) */}
                <div className="lg:col-span-7 h-full flex flex-col justify-between">
                  <div className="relative group overflow-hidden rounded-2xl border border-neutral-900 aspect-[16/10] lg:aspect-auto lg:h-[480px] bg-neutral-950 block w-full shadow-2xl">
                    <img
                      src="https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&q=80&w=1200"
                      alt="Land cargo transport truck on highway"
                      className="absolute inset-0 w-full h-full object-cover filter grayscale contrast-125 group-hover:scale-105 transition-all duration-1000 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent flex flex-col justify-end p-8">
                      <span className={`text-[10px] font-bold tracking-widest uppercase font-mono ${accent.text}`}>
                        01 / ROAD FREIGHT MOTOR CARRIER
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black text-white mt-1.5 tracking-tight">
                        전국 통합 육상 및 대형 중량물 책임 운송망
                      </h3>
                      <p className="text-neutral-300 text-xs sm:text-sm mt-1 max-w-md font-light">
                        안전 운송 보증 시스템을 통해 어떤 도로 여건에서도 정시간 정선 인수를 실현합니다.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Added Premium Corporate Partners Grid */}
              <div className="mt-20 pt-16 border-t border-neutral-900">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                  <div className="lg:col-span-4 space-y-4">
                    <span className={`text-[10px] inline-block font-bold tracking-widest uppercase font-mono ${accent.text}`}>
                      TRUSTED PARTNERSHIPS
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                      주요 협력 화주사
                    </h3>
                    <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed font-light">
                      오랜 신뢰와 압도적인 만족도로 검증된 협력. 대한민국을 움직이는 중공업, 기계, 배터리 및 물류 산업군 대표 파트너사와 함께 최상의 정시성을 실증하고 있습니다.
                    </p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <span className="px-2.5 py-1 rounded bg-neutral-950 border border-neutral-900 text-[10px] font-medium text-neutral-400">#안전책임운송</span>
                      <span className="px-2.5 py-1 rounded bg-neutral-950 border border-neutral-900 text-[10px] font-medium text-neutral-400">#중량특수화물</span>
                      <span className="px-2.5 py-1 rounded bg-neutral-950 border border-neutral-900 text-[10px] font-medium text-neutral-400">#신뢰경영</span>
                    </div>
                  </div>

                  <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {[
                      { name: '효성중공업', desc: '중전기/에너지 및 기기' },
                      { name: '세방전지', desc: '글로벌 초격차 축전지' },
                      { name: 'KCTC', desc: '종합 물류 터미널' },
                      { name: '포스텍', desc: '광학/정밀 엔지니어링' },
                      { name: '삼미금속', desc: '단조 및 정밀 금속부품' },
                      { name: '현대로템', desc: '철도/방산 및 중형플랜트' },
                      { name: 'HD현대마린엔진', desc: '글로벌 중대형 마린엔진' },
                      { name: 'HD현대크랭크샤프트', desc: '선박 핵심 부품 제조' },
                    ].map((partner, idx) => (
                      <div
                        key={partner.name}
                        className="group p-5 rounded-xl bg-neutral-950 border border-neutral-900 hover:border-neutral-700 hover:bg-neutral-900/40 shadow-[0_0_15px_rgba(255,255,255,0.01)] transition-all duration-300 flex flex-col justify-between h-28"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-mono text-neutral-600 group-hover:text-amber-400 transition-colors">
                            PARTNER.0{idx + 1}
                          </span>
                          <div className="w-1 h-1 rounded-full bg-neutral-800 group-hover:bg-amber-400 transition-colors"></div>
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-neutral-200 group-hover:text-white transition-colors">
                            {partner.name}
                          </h4>
                          <span className="text-[10px] text-neutral-500 block mt-0.5 font-light leading-tight">
                            {partner.desc}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Premium Services Carousel/Grid */}
          <section id="services" className="py-24 px-4 bg-[#1a1a1e] border-t border-b border-neutral-900">
            <div className="max-w-7xl mx-auto space-y-16">
              <div className="text-center space-y-4 max-w-3xl mx-auto">
                <span className={`text-xs inline-block font-bold tracking-widest uppercase font-mono ${accent.text}`}>
                  Our Services
                </span>
                <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                  비즈니스를 견인하는 지능형 운송 체계
                </h2>
                <p className="text-neutral-400 text-sm sm:text-base font-light">
                  최첨단 하드웨어와 전산 데이터 솔루션이 집약된 영남로직스만의 4대 핵심 물류 모델입니다.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {services.map((svc) => (
                  <div
                    key={svc.id}
                    className="p-8 rounded-2xl border border-neutral-900 bg-neutral-950 hover:border-neutral-800 transition-all group flex flex-col justify-between"
                  >
                    <div className="space-y-6">
                      <div className="inline-flex p-3 rounded-xl bg-neutral-900 border border-neutral-800 text-neutral-300 group-hover:text-white transition-all">
                        {svc.iconName === 'Package' && <Package className="w-6 h-6" />}
                        {svc.iconName === 'Truck' && <Truck className="w-6 h-6" />}
                        {svc.iconName === 'ThermometerSnowflake' && <Thermometer className="w-6 h-6 text-sky-400" />}
                        {svc.iconName === 'Compass' && <Compass className="w-6 h-6" />}
                      </div>

                      <div className="space-y-3">
                        <h3 className="text-xl font-bold text-white">{svc.title}</h3>
                        <p className="text-neutral-400 text-xs leading-relaxed font-light">{svc.description}</p>
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-neutral-900 space-y-2.5">
                      {svc.points.map((pt, i) => (
                        <div key={i} className="flex items-center gap-2 text-[10px] text-neutral-400">
                          <Check className={`w-3.5 h-3.5 ${accent.text} flex-shrink-0`} />
                          <span className="truncate">{pt}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
          
          









          {/* Detailed Online Quote/Inquiry Info */}
          <section id="contact" className="py-24 px-4 bg-[#141416] border-t border-neutral-900">
            <div className="max-w-4xl mx-auto space-y-12">
              <div className="text-center space-y-4">
                <span className={`text-xs inline-block font-bold tracking-widest uppercase font-mono ${accent.text}`}>
                  QUICK INQUIRY & CONTACT
                </span>
                <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight font-sans">
                  견적 및 상담 문의
                </h2>
                <p className="text-neutral-400 text-sm sm:text-base font-normal max-w-2xl mx-auto">
                  영남로직스는 신속하고 정확한 최적의 수송 솔루션을 약속합니다. 아래 연락처를 통해 편하게 문의 주시면 친절히 상담해 드립니다.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
                {/* Telephone Contact card */}
                <a 
                  href="tel:055-342-9466"
                  className="group rounded-2xl border border-neutral-900 bg-neutral-950 p-8 flex flex-col items-center text-center space-y-5 hover:border-neutral-700 transition-all duration-300"
                >
                  <div className={`p-4 rounded-full bg-neutral-900 border ${accent.border} group-hover:scale-110 transition-transform duration-300`}>
                    <Phone className={`w-8 h-8 ${accent.text}`} />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest font-mono block">전화문의</span>
                    <span className="text-2xl sm:text-3xl font-black text-white block">055-342-9466</span>
                  </div>
                  <p className="text-neutral-500 text-xs">모바일 기기에서 클릭 시 바로 전화로 연결됩니다.</p>
                </a>

                {/* Email Contact card */}
                <a 
                  href="mailto:bjlee4524@naver.com"
                  className="group rounded-2xl border border-neutral-900 bg-neutral-950 p-8 flex flex-col items-center text-center space-y-5 hover:border-neutral-700 transition-all duration-300"
                >
                  <div className={`p-4 rounded-full bg-neutral-900 border ${accent.border} group-hover:scale-110 transition-transform duration-300`}>
                    <Mail className={`w-8 h-8 ${accent.text}`} />
                  </div>
                  <div className="space-y-1">
                    <span className="text-xs font-bold text-neutral-400 uppercase tracking-widest font-mono block">이메일 문의</span>
                    <span className="text-xl sm:text-2xl font-black text-white block select-all break-all">bjlee4524@naver.com</span>
                  </div>
                  <p className="text-neutral-500 text-xs">클릭 시 이메일 발송 화면으로 연결됩니다.</p>
                </a>
              </div>
            </div>
          </section>

          {/* Core Location Section (100% Text-oriented Map & Location Details) */}
          <section id="location" className="py-24 px-4 bg-[#1a1a1e] border-t border-neutral-900">
            <div className="max-w-4xl mx-auto space-y-12">
              <div className="text-center space-y-4">
                <span className={`text-xs inline-block font-bold tracking-widest uppercase font-mono ${accent.text}`}>
                  HEADQUARTERS LOCATION
                </span>
                <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                  영남로직스 본사 오시는 길
                </h2>
                <p className="text-neutral-400 text-sm sm:text-base font-normal max-w-2xl mx-auto">
                  고객사의 든든한 물류 파트너로서 언제나 투명하고 신속한 소통을 약속합니다.
                </p>
              </div>

              <div className="rounded-2xl border border-neutral-850 bg-black/60 backdrop-blur-md p-8 sm:p-12 space-y-8">
                {/* 1. Address Block */}
                <div className="flex gap-4 items-start pb-8 border-b border-neutral-900">
                  <div className={`p-3 rounded-lg bg-neutral-900 border ${accent.border} shrink-0`}>
                    <MapPin className={`w-6 h-6 ${accent.text}`} />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono tracking-widest text-neutral-500 uppercase block">Office Address</span>
                    <h3 className="text-white text-xl sm:text-2xl font-bold leading-snug">
                      {settings.contactAddress}
                    </h3>
                    <p className="text-neutral-400 text-xs sm:text-sm">
                      경상남도 김해시 진영읍 진영로 48 (영남로직스 빌딩)
                    </p>
                  </div>
                </div>

                {/* 2. Contacts Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 pt-2">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-neutral-500" />
                      <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-neutral-400">대표전화</span>
                    </div>
                    <p className="text-white text-lg sm:text-xl font-black">{settings.contactPhone}</p>
                    <span className="text-[10px] text-neutral-500 block">실시간 배차 및 운송 협의</span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-neutral-500" />
                      <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-neutral-400">팩스번호</span>
                    </div>
                    <p className="text-white text-lg sm:text-xl font-black">055-342-9469</p>
                    <span className="text-[10px] text-neutral-500 block">서류 수신 및 계산서 접수</span>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-neutral-500" />
                      <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-neutral-400">이메일 주소</span>
                    </div>
                    <p className="text-white text-base sm:text-lg font-black break-all">{settings.contactEmail}</p>
                    <span className="text-[10px] text-neutral-500 block">제휴 및 견적 온라인 접수</span>
                  </div>
                </div>

                {/* 3. Business Hours info */}
                <div className="pt-6 border-t border-neutral-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-neutral-400">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-neutral-500" />
                    <span>
                      <strong className="text-neutral-300">내방 가능 시간:</strong> 평일 09:00 - 18:00 (토/일요일 및 공휴일 휴무)
                    </span>
                  </div>
                  <span className="text-[10px] text-neutral-600 font-mono tracking-widest uppercase">
                    Youngnam Logics HQ
                  </span>
                </div>
              </div>
            </div>
          </section>


        </main>
      ) : (
        /* ==================== CMS ADMIN DASHBOARD VIEW ==================== */
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 fade-in">
          {!isAdminAuthenticated ? (
            /* Admin Password Prompt */
            <div className="max-w-md mx-auto my-20 p-8 rounded-2xl glass-panel space-y-6 text-center">
              <div className="w-12 h-12 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center mx-auto">
                <Lock className="w-5 h-5 text-neutral-400" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-bold text-white">관리자 인증 및 비밀번호 입력</h3>
                <p className="text-xs text-neutral-400">
                  영남로직스 텍스트, 이미지, 테마 설정, 오더 목록을 실시간 변경 가공하기 위해 PIN을 통과해야 합니다.
                </p>
              </div>

              <form onSubmit={handleAdminAuth} className="space-y-4">
                <input
                  type="password"
                  placeholder="PIN 번호를 입력하세요 (기본: 1234)"
                  value={adminPin}
                  onChange={(e) => setAdminPin(e.target.value)}
                  className="w-full p-3 text-sm text-center tracking-widest rounded bg-neutral-950 border border-neutral-900 text-white focus:outline-none focus:border-neutral-700"
                />
                {pinError && <p className="text-xs text-rose-500 font-medium">{pinError}</p>}
                
                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded text-xs font-bold bg-white text-black hover:bg-neutral-200"
                  >
                    인증하기
                  </button>
                </div>
              </form>

              <div className="p-3 bg-neutral-950/60 rounded border border-neutral-900 text-[10px] text-neutral-500">
                힌트: 데모용 패스코드는 <strong className="text-neutral-300">1234</strong> 입니다. 입력하고 접속하시면 됩니다.
              </div>
            </div>
          ) : (
            /* Main Authorized Dashboard */
            <div className="space-y-10">
              {/* Authorized Header info */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-neutral-900 pb-8">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span className="text-xs font-mono uppercase text-emerald-400 tracking-wider">YN_CMS_SYS v2.4 (AUTHORIZED)</span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">수성 실시간 CMS 관리 포털</h3>
                  <p className="text-xs text-neutral-400">
                    관리자가 가공하는 모든 정보는 브라우저 스토리지에 무사 저장되며, 홈페이지 미리보기에 즉각 동기화 연출됩니다.
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <button
                    onClick={handleResetToDefault}
                    className="px-4 py-2 rounded border border-rose-900/50 hover:bg-rose-950/20 text-rose-400 text-xs font-sans tracking-wide"
                  >
                    초기 기본값으로 강제 리셋
                  </button>
                  <button
                    onClick={() => {
                      setIsAdminAuthenticated(false);
                      setAdminPin('');
                    }}
                    className="px-4 py-2 rounded bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-white text-xs font-mono uppercase"
                  >
                    대시보드 잠금 아웃
                  </button>
                  <button
                    onClick={() => setActiveTab('main')}
                    className={`px-4 py-2 rounded text-xs font-sans font-bold ${accent.bg} ${accent.bgHover}`}
                  >
                    적용 미리보기 홈 화면으로 가기
                  </button>
                </div>
              </div>

              {/* Sub Navigation tabs */}
              <div className="flex flex-wrap items-center gap-2 border-b border-neutral-900 pb-4">
                <button
                  type="button"
                  onClick={() => setAdminSubTab('design')}
                  className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    adminSubTab === 'design'
                      ? 'bg-neutral-900 text-white border border-neutral-800'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-950'
                  }`}
                >
                  <Settings2 className="w-3.5 h-3.5 inline-block mr-1.5 -mt-0.5" />
                  기본 문구 & 비주얼 테마
                </button>

                <button
                  type="button"
                  onClick={() => setAdminSubTab('vehicles')}
                  className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    adminSubTab === 'vehicles'
                      ? 'bg-neutral-900 text-white border border-neutral-800'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-950'
                  }`}
                >
                  <Truck className="w-3.5 h-3.5 inline-block mr-1.5 -mt-0.5" />
                  운송 차량 규격 & 단가표
                </button>

                <button
                  type="button"
                  onClick={() => setAdminSubTab('crm')}
                  className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all gap-1.5 relative ${
                    adminSubTab === 'crm'
                      ? 'bg-neutral-900 text-white border border-neutral-800'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-950'
                  }`}
                >
                  <FileText className="w-3.5 h-3.5 inline-block mr-1.5 -mt-0.5" />
                  실시간 견적 & 문의 CRM 수집
                  {inquiries.filter((t) => t.status === 'pending').length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center">
                      {inquiries.filter((t) => t.status === 'pending').length}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setAdminSubTab('cases')}
                  className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    adminSubTab === 'cases'
                      ? 'bg-neutral-900 text-white border border-neutral-800'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-950'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 inline-block mr-1.5 -mt-0.5" />
                  포트폴리오 우수 레코드
                </button>

                <button
                  type="button"
                  onClick={() => setAdminSubTab('seo')}
                  className={`px-4 py-2.5 rounded-lg text-xs font-bold transition-all ${
                    adminSubTab === 'seo'
                      ? 'bg-neutral-900 text-white border border-neutral-800'
                      : 'text-neutral-400 hover:text-white hover:bg-neutral-950'
                  }`}
                >
                  <Compass className="w-3.5 h-3.5 inline-block mr-1.5 -mt-0.5" />
                  SEO 최적화 & 메타태깅
                </button>
              </div>

              {/* TAB CONTENT 1: Settings & Color Presets */}
              {adminSubTab === 'design' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start fade-in">
                  <div className="lg:col-span-8 space-y-6">
                    <div className="p-6 rounded-2xl border border-neutral-900 bg-neutral-950 space-y-6">
                      <h4 className="text-base font-bold text-white mb-2">핵심 텍스트 / 슬로건 내용 실시간 개작</h4>
                      
                      <div className="space-y-4 text-xs">
                        <div className="space-y-1.5">
                          <label className="text-neutral-400">에이전시 공식 사명</label>
                          <input
                            type="text"
                            value={settings.agencyName}
                            onChange={(e) => setSettings({ ...settings, agencyName: e.target.value })}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-neutral-400">헤더 메인 대형 슬로건</label>
                          <input
                            type="text"
                            value={settings.slogan}
                            onChange={(e) => setSettings({ ...settings, slogan: e.target.value })}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                          <span className="text-[10px] text-neutral-500">홈페이지 랜딩 최상단에 마킹되는 중심 타이틀</span>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-neutral-400">보조 하위 슬로건 요약문</label>
                          <input
                            type="text"
                            value={settings.subSlogan}
                            onChange={(e) => setSettings({ ...settings, subSlogan: e.target.value })}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-neutral-400">회사 소개글 타이틀</label>
                            <input
                              type="text"
                              value={settings.aboutTitle}
                              onChange={(e) => setSettings({ ...settings, aboutTitle: e.target.value })}
                              className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-neutral-400">연동 기본 킬로미터당 가산 운임 단가 수율 (₩)</label>
                            <input
                              type="number"
                              value={settings.baseRatePerKm}
                              onChange={(e) => setSettings({ ...settings, baseRatePerKm: parseInt(e.target.value) || 2200 })}
                              className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                            />
                            <span className="text-[10px] text-neutral-500">1km당 운임 기준 가중율 (디폴트: 2,200₩)</span>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-neutral-400">회사 개벽 철학 소개 내용</label>
                          <textarea
                            rows={3}
                            value={settings.aboutText}
                            onChange={(e) => setSettings({ ...settings, aboutText: e.target.value })}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="p-6 rounded-2xl border border-neutral-900 bg-neutral-950 space-y-6">
                      <h4 className="text-base font-bold text-white mb-2">대외 홍보 대표처 정보 & 소셜 링크</h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div className="space-y-1.5">
                          <label className="text-neutral-400">대표 이메일 주소</label>
                          <input
                            type="email"
                            value={settings.contactEmail}
                            onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-neutral-400">대표 물류 상담국 번호</label>
                          <input
                            type="text"
                            value={settings.contactPhone}
                            onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="text-neutral-400">종합 물류센터 소재지 주소</label>
                          <input
                            type="text"
                            value={settings.contactAddress}
                            onChange={(e) => setSettings({ ...settings, contactAddress: e.target.value })}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-neutral-400">인스타그램 링크</label>
                          <input
                            type="url"
                            value={settings.instagramUrl}
                            onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-neutral-400">페이스북 파트너스 링크</label>
                          <input
                            type="url"
                            value={settings.facebookUrl}
                            onChange={(e) => setSettings({ ...settings, facebookUrl: e.target.value })}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Sidebar Visual Presets panel */}
                  <div className="lg:col-span-4 space-y-6">
                    <div className="p-6 rounded-2xl glass-panel space-y-6">
                      <h4 className="text-base font-bold text-white mb-2">프리엄 엠비언트 테마 & 컬러</h4>
                      
                      <div className="space-y-5 text-xs">
                        {/* Selector 1: Accent color */}
                        <div className="space-y-2.5">
                          <span className="text-neutral-400 font-medium block">브랜드 시그니처 하이라이트 칼라</span>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setSettings({ ...settings, accentColor: 'white' })}
                              className={`p-3 rounded-lg border text-center font-bold tracking-wider transition-all ${
                                settings.accentColor === 'white'
                                  ? 'bg-white text-black border-white'
                                  : 'bg-neutral-950 text-neutral-400 border-neutral-900 hover:border-neutral-850'
                              }`}
                            >
                              Pure White
                            </button>

                            <button
                              type="button"
                              onClick={() => setSettings({ ...settings, accentColor: 'gold' })}
                              className={`p-3 rounded-lg border text-center font-bold tracking-wider transition-all ${
                                settings.accentColor === 'gold'
                                  ? 'bg-amber-950/40 text-amber-300 border-amber-500'
                                  : 'bg-neutral-950 text-neutral-400 border-neutral-900 hover:border-neutral-850'
                              }`}
                            >
                              Luxury Gold
                            </button>

                            <button
                              type="button"
                              onClick={() => setSettings({ ...settings, accentColor: 'blue' })}
                              className={`p-3 rounded-lg border text-center font-bold tracking-wider transition-all ${
                                settings.accentColor === 'blue'
                                  ? 'bg-sky-950/40 text-sky-300 border-sky-500'
                                  : 'bg-neutral-950 text-neutral-400 border-neutral-900 hover:border-neutral-850'
                              }`}
                            >
                              IoT Cyber Blue
                            </button>

                            <button
                              type="button"
                              onClick={() => setSettings({ ...settings, accentColor: 'emerald' })}
                              className={`p-3 rounded-lg border text-center font-bold tracking-wider transition-all ${
                                settings.accentColor === 'emerald'
                                  ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500'
                                  : 'bg-neutral-950 text-neutral-400 border-neutral-900 hover:border-neutral-850'
                              }`}
                            >
                              Eco Emerald
                            </button>
                          </div>
                        </div>

                        {/* Selector 2: Font Preset */}
                        <div className="space-y-2.5">
                          <span className="text-neutral-400 font-medium block">하이 타이포그래피 정렬 스킨</span>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setSettings({ ...settings, fontPreset: 'sans' })}
                              className={`p-3 rounded-lg border text-center font-bold tracking-wider transition-all ${
                                settings.fontPreset === 'sans'
                                  ? 'bg-neutral-900 text-white border-neutral-700'
                                  : 'bg-neutral-950 text-neutral-500 border-neutral-900'
                              }`}
                            >
                              Space Sans (현대적)
                            </button>

                            <button
                              type="button"
                              onClick={() => setSettings({ ...settings, fontPreset: 'serif' })}
                              className={`p-3 rounded-lg border text-center font-bold tracking-wider transition-all ${
                                settings.fontPreset === 'serif'
                                  ? 'bg-neutral-900 text-white border-neutral-700'
                                  : 'bg-neutral-950 text-neutral-500 border-neutral-900'
                              }`}
                            >
                              Serif Playfair (고급)
                            </button>
                          </div>
                          <span className="text-[10px] text-neutral-500 leading-relaxed block">
                            전통 명조 한자릿대 명예를 지닌 명주 및 현대적 디자인 성격을 고릅니다.
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB CONTENT 2: Vehicles Registry and Rates system */}
              {adminSubTab === 'vehicles' && (
                <div className="space-y-6 fade-in">
                  <div className="p-6 rounded-2xl border border-neutral-900 bg-neutral-950 space-y-4">
                    <h4 className="text-base font-bold text-white mb-2">운임 기본 차종 규격 가용성 조정</h4>
                    <p className="text-xs text-neutral-400">
                      여기의 각 레코드를 가감 및 변경하면, 앞부분의 "실시간 간이 견적료 수치"가 연산식에 정밀히 대입되어 재수정됩니다.
                    </p>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs text-neutral-400">
                        <thead>
                          <tr className="border-b border-neutral-900 text-neutral-500">
                            <th className="py-3 px-4">가용차종</th>
                            <th className="py-3 px-4">소속 Payload</th>
                            <th className="py-3 px-4">기본 고정 배차금 (₩)</th>
                            <th className="py-3 px-4">1Km당 거리 운임료 (₩)</th>
                            <th className="py-3 px-4">상세 기종 스펙</th>
                            <th className="py-3 px-4 text-center">노출 가용성</th>
                          </tr>
                        </thead>
                        <tbody>
                          {vehicles.map((v) => (
                            <tr key={v.id} className="border-b border-neutral-900 hover:bg-neutral-950/60 transition-all">
                              <td className="py-3 px-4 font-bold text-white">{v.name}</td>
                              <td className="py-3 px-4 font-mono text-neutral-300">{v.tonnage}</td>
                              <td className="py-3 px-4">
                                <input
                                  type="number"
                                  value={v.baseCost}
                                  onChange={(e) => {
                                    const value = parseInt(e.target.value) || 0;
                                    setVehicles((prev) =>
                                      prev.map((item) => (item.id === v.id ? { ...item, baseCost: value } : item))
                                    );
                                  }}
                                  className="bg-neutral-900 border border-neutral-800 text-white rounded p-1 w-28 text-right font-mono"
                                />
                              </td>
                              <td className="py-3 px-4">
                                <input
                                  type="number"
                                  value={v.perKmCost}
                                  onChange={(e) => {
                                    const value = parseInt(e.target.value) || 0;
                                    setVehicles((prev) =>
                                      prev.map((item) => (item.id === v.id ? { ...item, perKmCost: value } : item))
                                    );
                                  }}
                                  className="bg-neutral-900 border border-neutral-800 text-white rounded p-1 w-24 text-right font-mono"
                                />
                              </td>
                              <td className="py-3 px-4 text-neutral-500 max-w-xs truncate">{v.description}</td>
                              <td className="py-3 px-4 text-center">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setVehicles((prev) =>
                                      prev.map((item) => (item.id === v.id ? { ...item, isActive: !item.isActive } : item))
                                    );
                                    triggerToast('차주 가용 등급이 가공되었습니다.', 'info');
                                  }}
                                  className={`px-3 py-1 rounded text-[10px] font-bold ${
                                    v.isActive
                                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-900'
                                      : 'bg-neutral-900 text-neutral-600 border border-neutral-850'
                                  }`}
                                >
                                  {v.isActive ? '가용 노출' : '일시 품절'}
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB CONTENT 3: CRM Inbound Inquiry Logs */}
              {adminSubTab === 'crm' && (
                <div className="space-y-6 fade-in">
                  <div className="p-6 rounded-2xl border border-neutral-900 bg-neutral-950 space-y-4">
                    <div className="flex justify-between items-center pb-2 border-b border-neutral-900">
                      <h4 className="text-base font-bold text-white mb-2">실시간 배차 및 상담 CRM 오더 제어망</h4>
                      <span className="text-xs text-neutral-400">전체 데이터: {inquiries.length} 건</span>
                    </div>

                    <div className="space-y-4 pt-2">
                      {inquiries.length === 0 ? (
                        <div className="text-center py-12 text-neutral-600 text-xs">
                          현재 신규로 수령한 견적서 및 운송 희망 예약이 한 건도 존재하지 않습니다.
                        </div>
                      ) : (
                        inquiries.map((inq) => (
                          <div
                            key={inq.id}
                            className="p-5 rounded-xl border border-neutral-900 bg-neutral-950 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6"
                          >
                            <div className="space-y-3 flex-1 text-xs text-neutral-400">
                              <div className="flex items-center gap-3">
                                <span className="font-bold text-sm text-white">{inq.name}님</span>
                                <span className="text-neutral-500 font-mono">[{new Date(inq.createdAt).toLocaleString()}]</span>
                                <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono capitalize ${
                                  inq.status === 'pending'
                                    ? 'bg-amber-950 text-amber-400 border border-amber-900'
                                    : inq.status === 'completed'
                                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-900'
                                    : inq.status === 'shipping'
                                    ? 'bg-blue-950 text-blue-400 border border-blue-900'
                                    : 'bg-neutral-900 text-neutral-500 border border-neutral-850'
                                }`}>
                                  상태: {inq.status}
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-3 gap-y-1 gap-x-4">
                                <p>전화: <strong className="text-neutral-200">{inq.phone}</strong></p>
                                <p>메일: <strong className="text-neutral-200">{inq.email}</strong></p>
                                <p>분야: <strong className="text-neutral-200">{inq.serviceType}</strong></p>
                                {inq.distanceKm > 0 && (
                                  <>
                                    <p>지정 차종: <strong className="text-neutral-250">{inq.vehicleType}</strong></p>
                                    <p>총 이동거리: <strong className="text-neutral-250">{inq.distanceKm} Km</strong></p>
                                    <p>계산 견적 대가: <strong className={`font-bold ${accent.text}`}>₩{inq.estimatedCost.toLocaleString()}</strong></p>
                                  </>
                                )}
                              </div>
                              
                              <p className="border-t border-neutral-900 pt-3 text-neutral-500 italic">
                                "{inq.message || '전달 내역이 비었습니다.'}"
                              </p>
                            </div>

                            {/* Status Control Toggles for interactive simulator flow */}
                            <div className="flex sm:flex-col items-stretch gap-2 w-full sm:w-auto">
                              <div className="relative rounded bg-neutral-900 p-1 flex items-center justify-between text-[11px] gap-2">
                                <span className="text-neutral-500 ml-1">상태 변경:</span>
                                <select
                                  value={inq.status}
                                  onChange={(e) => updateInquiryStatus(inq.id, e.target.value as InboundInquiry['status'])}
                                  className="bg-neutral-950 text-white rounded py-1 px-2 border border-neutral-800 text-[10px]"
                                >
                                  <option value="pending">pending (접수대기)</option>
                                  <option value="matched">matched (배차완료)</option>
                                  <option value="shipping">shipping (운송중)</option>
                                  <option value="completed">completed (배송완료)</option>
                                  <option value="canceled">canceled (취소됨)</option>
                                </select>
                              </div>

                              <button
                                type="button"
                                onClick={() => deleteInquiry(inq.id)}
                                className="px-3 py-1.5 rounded bg-red-950/40 hover:bg-red-950 text-red-400 text-xs text-center border border-red-900/40"
                              >
                                의뢰서 임의 영구 파기
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB CONTENT 4: Portfolio Client cases writer */}
              {adminSubTab === 'cases' && (
                <div className="space-y-6 fade-in">
                  <div className="p-6 rounded-2xl border border-neutral-900 bg-neutral-950 space-y-6">
                    <h4 className="text-base font-bold text-white mb-2">신규 우수 수송례 포트폴리오 사례 작성</h4>
                    
                    <form onSubmit={handleAddCase} className="space-y-4 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-neutral-400">수송 프로젝트 명 <span className="text-rose-500">*</span></label>
                          <input
                            type="text"
                            required
                            placeholder="예) CJ 연계 대구 북부 수거 허브 정기선"
                            value={newCaseTitle}
                            onChange={(e) => setNewCaseTitle(e.target.value)}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-neutral-400">상대 클라이언트 기업 명 <span className="text-rose-500">*</span></label>
                          <input
                            type="text"
                            required
                            placeholder="예) CJ 오쇼핑 남부센터"
                            value={newCaseClient}
                            onChange={(e) => setNewCaseClient(e.target.value)}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-neutral-400">물류 세부분야 대구분</label>
                          <select
                            value={newCaseCategory}
                            onChange={(e) => setNewCaseCategory(e.target.value as any)}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          >
                            <option value="3PL">3PL 통합 물류</option>
                            <option value="FTL">정기 배차 수송</option>
                            <option value="ColdChain">온도 예민 콜드체인</option>
                            <option value="Container">수출입 컨테이너</option>
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-neutral-400">수행 성공 연도</label>
                          <input
                            type="text"
                            placeholder="예) 2026"
                            value={newCaseYear}
                            onChange={(e) => setNewCaseYear(e.target.value)}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="text-neutral-400">수송 관제 노선 위치 <span className="text-rose-500">*</span></label>
                          <input
                            type="text"
                            required
                            placeholder="예) 부산 사상구 - 대구 특수 야지 코스"
                            value={newCaseLocation}
                            onChange={(e) => setNewCaseLocation(e.target.value)}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-neutral-400">커버 고해상도 그래픽 대표 이미지 링크 URL</label>
                        <input
                          type="url"
                          value={newCaseImage}
                          onChange={(e) => setNewCaseImage(e.target.value)}
                          className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none font-mono text-[11px]"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-neutral-400">물류 혁신 성공 스토리 상세 묘사</label>
                        <textarea
                          rows={3}
                          placeholder="온도제어 장치 섭외, 주사기 전송 속도 향상, 상하차 가이드 등 구체적인 해결 내역을 기입하세요."
                          value={newCaseDescription}
                          onChange={(e) => setNewCaseDescription(e.target.value)}
                          className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                        />
                      </div>

                      <div className="pt-2">
                        <button
                          type="submit"
                          className="px-6 py-3 rounded text-xs font-bold bg-white text-black hover:bg-neutral-205 transition-all"
                        >
                          신규 수송 포트폴리오 사례 데이터 업로드
                        </button>
                      </div>
                    </form>
                  </div>

                  {/* Portfolio grid inside Admin to view and edit/delete */}
                  <div className="p-6 rounded-2xl border border-neutral-900 bg-neutral-950 space-y-4">
                    <h4 className="text-sm font-bold text-white">현존 등록완료 포트폴리오 기사 리스트</h4>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {cases.map((cs) => (
                        <div key={cs.id} className="p-4 rounded-xl border border-neutral-900 bg-black flex justify-between gap-4">
                          <img
                            src={cs.imageUrl}
                            alt=""
                            className="w-16 h-16 object-cover rounded bg-neutral-900 filter grayscale flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0 text-xs">
                            <span className="text-[10px] text-neutral-500 block font-mono">{cs.category} | {cs.client}</span>
                            <span className="font-bold text-white block truncate mt-0.5">{cs.title}</span>
                            <span className="text-[10px] text-neutral-400 block mt-1">{cs.location}</span>
                            
                            <button
                              type="button"
                              onClick={() => handleDeleteCase(cs.id)}
                              className="text-[10px] text-red-400 hover:underline mt-2 flex items-center gap-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>삭제하기</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB CONTENT 5: SEO and Sitemap settings */}
              {adminSubTab === 'seo' && (
                <div className="space-y-6 fade-in">
                  <div className="p-6 rounded-2xl border border-neutral-900 bg-neutral-950 space-y-6">
                    <h4 className="text-base font-bold text-white mb-2">메타데이터 제어 및 SEO 자동화 로직</h4>
                    <p className="text-xs text-neutral-400">
                      네이버 웹마스터도구 및 구글 검색 콘솔(Google Search Console) 수집 봇을 위한 메타헤드 및 기본 태그 정보를 최적화 조율합니다.
                    </p>

                    <div className="space-y-4 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-neutral-400">{"기본 <title> 메타 태그 지정"}</label>
                          <input
                            type="text"
                            value={settings.seoTitle}
                            onChange={(e) => setSettings({ ...settings, seoTitle: e.target.value })}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-neutral-400">Description 디스크립션 태그 요약문</label>
                          <input
                            type="text"
                            value={settings.seoDescription}
                            onChange={(e) => setSettings({ ...settings, seoDescription: e.target.value })}
                            className="w-full p-3 rounded bg-neutral-900 border border-neutral-800 text-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-900 space-y-4 font-mono text-xs">
                        <span className="text-neutral-400 font-bold block">네이버/구글 색인 로봇 수집용 메타 태그 예시:</span>
                        <div className="bg-neutral-900 rounded p-4 text-[11px] text-neutral-300 space-y-1 overflow-x-auto text-left">
                          <p className="text-neutral-500">&lt;!-- SEO Meta Generated by Youngnam Logics Creator --&gt;</p>
                          <p>&lt;title&gt;{settings.seoTitle}&lt;/title&gt;</p>
                          <p>&lt;meta name="description" content="{settings.seoDescription}" /&gt;</p>
                          <p>&lt;meta property="og:type" content="website" /&gt;</p>
                          <p>&lt;meta property="og:title" content="{settings.seoTitle}" /&gt;</p>
                          <p>&lt;meta property="og:description" content="{settings.seoDescription}" /&gt;</p>
                          <p>&lt;meta property="og:image" content="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80" /&gt;</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Modern Luxury Minimalist Footer */}
      <footer className="bg-[#101012] border-t border-neutral-900 text-neutral-400 text-xs py-16 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 items-start">
          <div className="md:col-span-7 space-y-4">
            <div className="flex items-center gap-2">
              <div className={`p-1.5 rounded bg-neutral-900 border ${accent.border}`}>
                <Truck className={`w-4 h-4 ${accent.text}`} />
              </div>
              <span className="text-base font-bold text-white tracking-wider uppercase font-sans">
                {settings.agencyName}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-neutral-400 max-w-sm">
              영남로직스는 전국 정규 화물 연망 및 스마트 배차 전산 솔루션을 기반으로 한 프리미엄 종합 물류 주선원입니다. 고객님의 소중한 화물 가치를 위해 단 1m도 안전하게 이동합니다.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a href={settings.instagramUrl} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                Instagram
              </a>
              <a href={settings.facebookUrl} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                Facebook
              </a>
              <a href={settings.linkedinUrl} target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                LinkedIn
              </a>
            </div>
            <p className="text-neutral-600 block pt-4 text-[10px]">© 2026 Youngnam Logics. Luxury Logistics. All Rights Reserved.</p>
          </div>

          <div className="md:col-span-5 space-y-3">
            <span className="text-[11px] font-bold text-white uppercase tracking-wider block font-mono">Contact & Location</span>
            <div className="space-y-2 text-[11px] text-neutral-500">
              <p className="flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-neutral-400 mt-0.5" />
                <span>{settings.contactAddress}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 flex-shrink-0 text-neutral-400" />
                <span>대표 유선전화: {settings.contactPhone}</span>
              </p>
              <p className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 flex-shrink-0 text-neutral-400" />
                <span>팩스번호: 055-342-9469</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 flex-shrink-0 text-neutral-400" />
                <span>공식 파트너 이메일: {settings.contactEmail}</span>
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Sitemap Modal Tool for complete client preview */}
      {isSitemapModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
          <div className="w-full max-w-2xl rounded-2xl bg-neutral-950 border border-neutral-850 p-6 sm:p-8 space-y-6 relative max-h-[85vh] overflow-y-auto">
            <button
              onClick={() => setIsSitemapModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 text-neutral-400 hover:text-white rounded-md bg-neutral-900 border border-neutral-800"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-2">
              <span className="text-xs text-amber-400 font-mono tracking-widest block uppercase">AUTO GENERATED FOR SEARCH ENGINE CRAWLER</span>
              <h3 className="text-xl font-bold text-white">XML 사이트맵 규격 생성 대장</h3>
              <p className="text-xs text-neutral-400 leading-relaxed">
                검색 엔진(구글, 네이버 등) 색인 로깅에 즉시 복사하여 등록할 수 있는 실제 sitemap.xml 파일 내용입니다. 영남로직스 CMS는 사이트맵을 실시간 자동 변환하도록 조력합니다.
              </p>
            </div>

            <div className="bg-neutral-900 rounded p-4 font-mono text-[11px] text-neutral-300 space-y-2 overflow-x-auto text-left max-h-80 select-all">
              <p className="text-neutral-500">&lt;?xml version="1.0" encoding="UTF-8"?&gt;</p>
              <p className="text-neutral-500">&lt;urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"&gt;</p>
              <p className="pl-4">&lt;url&gt;</p>
              <p className="pl-8">&lt;loc&gt;https://ynlogics.co.kr/&lt;/loc&gt;</p>
              <p className="pl-8">&lt;lastmod&gt;{new Date().toISOString().slice(0, 10)}&lt;/lastmod&gt;</p>
              <p className="pl-8">&lt;changefreq&gt;daily&lt;/changefreq&gt;</p>
              <p className="pl-8">&lt;priority&gt;1.0&lt;/priority&gt;</p>
              <p className="pl-4">&lt;/url&gt;</p>
              {cases.map((c) => (
                <div key={c.id} className="pl-4">
                  <p>&lt;url&gt;</p>
                  <p className="pl-4">&lt;loc&gt;https://ynlogics.co.kr/case/{c.id}&lt;/loc&gt;</p>
                  <p className="pl-4">&lt;lastmod&gt;{new Date().toISOString().slice(0, 10)}&lt;/lastmod&gt;</p>
                  <p className="pl-4">&lt;changefreq&gt;weekly&lt;/changefreq&gt;</p>
                  <p className="pl-4">&lt;priority&gt;0.7&lt;/priority&gt;</p>
                  <p>&lt;/url&gt;</p>
                </div>
              ))}
              <p className="text-neutral-500">&lt;/urlset&gt;</p>
            </div>

            <div className="text-center">
              <button
                onClick={() => setIsSitemapModalOpen(false)}
                className="px-6 py-2 rounded bg-white text-black text-xs font-bold font-sans"
              >
                본 창 닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
