import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../../components/common/Header';
import Footer from '../../components/common/Footer';
import { fetchAiRecommendations } from '../../api/aiApi';
import './AiRecommendPage.css';

const COMPANION_OPTIONS = [
    { value: 'ALONE', icon: '🎧', label: '혼자 여유롭게', desc: '몰입감 높은 스토리와 연출' },
    { value: 'COUPLE', icon: '💑', label: '연인과 로맨틱하게', desc: '분위기 좋은 데이트 코스' },
    { value: 'PARENTS', icon: '👨‍👩‍👧', label: '부모님과 함께', desc: '호불호 없는 감동과 웅장함' },
    { value: 'FRIENDS', icon: '🎉', label: '친구와 신나게', desc: '에너지 넘치는 현장감' },
];

const REGION_OPTIONS = [
    { value: null, label: '전체' },
    { value: 'SEOUL', label: '서울' },
    { value: 'GYEONGGI', label: '경기' },
    { value: 'BUSAN', label: '부산' },
    { value: 'OTHER', label: '기타 지역' },
];

const BUDGET_OPTIONS = [
    { value: null, label: '예산 상관없음' },
    { value: 50000, label: '5만 원 이하' },
    { value: 100000, label: '10만 원 이하' },
    { value: 150000, label: '15만 원 이하' },
];

const CATEGORY_OPTIONS = [
    { value: null, label: '전체 장르 추천', icon: '✨' },
    { value: 'MUSICAL', label: '뮤지컬', icon: '🎭' },
    { value: 'THEATER', label: '연극', icon: '🎬' },
    { value: 'CONCERT', label: '콘서트', icon: '🎤' },
    { value: 'CLASSIC', label: '클래식', icon: '🎻' },
    { value: 'KOREAN_MUSIC', label: '국악', icon: '🥁' },
];

export default function AiRecommendPage() {
    const navigate = useNavigate();

    // 스텝 카드 덱 상태 (0, 1, 2)
    const [currentStep, setCurrentStep] = useState(0);

    // 사용자 선택 값 (DB 코드 기준)
    const [companion, setCompanion] = useState('FRIENDS');
    const [region, setRegion] = useState('SEOUL');
    const [maxPrice, setMaxPrice] = useState(100000);
    const [category, setCategory] = useState('MUSICAL');

    // AI 추천 결과 & 결과 캐러셀 인덱스
    const [loading, setLoading] = useState(false);
    const [aiComment, setAiComment] = useState('');
    const [recommendations, setRecommendations] = useState([]);
    const [hasSearched, setHasSearched] = useState(false);
    const [activeSlide, setActiveSlide] = useState(0);

    const selectedCompanionObj = COMPANION_OPTIONS.find((c) => c.value === companion);
    const selectedRegionObj = REGION_OPTIONS.find((r) => r.value === region);
    const selectedBudgetObj = BUDGET_OPTIONS.find((b) => b.value === maxPrice);
    const selectedCategoryObj = CATEGORY_OPTIONS.find((c) => c.value === category);

    const handleRecommend = async () => {
        if (loading) return;
        setLoading(true);
        setHasSearched(true);

        try {
            const data = await fetchAiRecommendations({
                companion,
                region,
                maxPrice,
                category,
            });

            const items = Array.isArray(data.items) ? data.items : [];
            setAiComment(data.summary || '선택하신 취향과 조건에 딱 맞는 K-PASS 추천 공연입니다.');
            setRecommendations(items);
            setActiveSlide(0);
        } catch (error) {
            console.error('AI 공연 추천 실패:', error);
            const msg = error.response?.data?.message || 'AI 추천을 불러오는 중 오류가 발생했습니다.';
            alert(msg);
            setRecommendations([]);
        } finally {
            setLoading(false);
        }
    };

    const handlePrevSlide = () => {
        if (recommendations.length <= 1) return;
        setActiveSlide((prev) => (prev - 1 + recommendations.length) % recommendations.length);
    };

    const handleNextSlide = () => {
        if (recommendations.length <= 1) return;
        setActiveSlide((prev) => (prev + 1) % recommendations.length);
    };

    const getCardPosition = (index) => {
        const total = recommendations.length;
        if (total <= 1) return 'center';

        let diff = index - activeSlide;
        if (total >= 3) {
            if (diff > total / 2) diff -= total;
            if (diff < -total / 2) diff += total;
        }

        if (diff === 0) return 'center';
        if (diff === -1) return 'left';
        if (diff === 1) return 'right';
        return 'hidden';
    };

    const handleGoDetail = (performanceId) => {
        navigate('/kpass/detail', { state: { performanceId, id: performanceId } });
    };

    const handleResetWizard = () => {
        setHasSearched(false);
        setCurrentStep(0);
    };

    return (
        <div className="ai-page-wrapper">
            <Header />

            <main className="ai-container">
                <section className="ai-hero">
                    <span className="ai-badge">K-PASS AI CURATOR</span>
                    <h2>나만을 위한 AI 공연 큐레이션</h2>
                    <p>카드를 넘기며 조건을 고르면 K-PASS 실시간 공연 데이터에서 딱 맞는 3편을 뽑아드립니다.</p>
                </section>

                {/* 선택된 조건 요약 태그 바 */}
                <div className="ai-selected-tags">
                    <span className="tag-pill">#{selectedCompanionObj?.label}</span>
                    <span className="tag-pill">#{selectedRegionObj?.label}</span>
                    <span className="tag-pill">#{selectedBudgetObj?.label}</span>
                    <span className="tag-pill">#{selectedCategoryObj?.label}</span>
                </div>

                {/* 1. 입력 단계: 스텝 카드 캐러셀 */}
                {!hasSearched && (
                    <section className="wizard-carousel-section">
                        <div className="wizard-stepper">
                            {['01 동행', '02 지역·예산', '03 장르'].map((stepLabel, idx) => (
                                <button
                                    key={stepLabel}
                                    type="button"
                                    className={`stepper-dot ${currentStep === idx ? 'active' : ''} ${currentStep > idx ? 'done' : ''}`}
                                    onClick={() => setCurrentStep(idx)}
                                >
                                    {stepLabel}
                                </button>
                            ))}
                        </div>

                        <div className="wizard-viewport">
                            <div
                                className="wizard-track"
                                style={{ transform: `translateX(-${currentStep * 100}%)` }}
                            >
                                {/* CARD 1: 동행자 */}
                                <div className="wizard-slide">
                                    <div className="wizard-card">
                                        <div className="wizard-card-header">
                                            <span className="step-tag">STEP 1 / 3</span>
                                            <h3>누구와 함께 관람하시나요?</h3>
                                        </div>

                                        <div className="companion-grid">
                                            {COMPANION_OPTIONS.map((opt) => (
                                                <button
                                                    key={opt.value}
                                                    type="button"
                                                    className={`companion-card ${companion === opt.value ? 'selected' : ''}`}
                                                    onClick={() => {
                                                        setCompanion(opt.value);
                                                        setCurrentStep(1);
                                                    }}
                                                >
                                                    <span className="companion-icon">{opt.icon}</span>
                                                    <div>
                                                        <strong>{opt.label}</strong>
                                                        <p>{opt.desc}</p>
                                                    </div>
                                                </button>
                                            ))}
                                        </div>

                                        <div className="wizard-footer end">
                                            <button
                                                type="button"
                                                className="wizard-next-btn"
                                                onClick={() => setCurrentStep(1)}
                                            >
                                                다음 단계 →
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* CARD 2: 지역 & 예산 */}
                                <div className="wizard-slide">
                                    <div className="wizard-card">
                                        <div className="wizard-card-header">
                                            <span className="step-tag">STEP 2 / 3</span>
                                            <h3>희망 지역과 1인 예산을 골라주세요</h3>
                                        </div>

                                        <div className="filter-block">
                                            <label>관람 지역</label>
                                            <div className="chip-group">
                                                {REGION_OPTIONS.map((reg) => (
                                                    <button
                                                        key={reg.label}
                                                        type="button"
                                                        className={`chip-btn ${region === reg.value ? 'selected' : ''}`}
                                                        onClick={() => setRegion(reg.value)}
                                                    >
                                                        {reg.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="filter-block">
                                            <label>1인 티켓 예산</label>
                                            <div className="chip-group">
                                                {BUDGET_OPTIONS.map((b) => (
                                                    <button
                                                        key={b.label}
                                                        type="button"
                                                        className={`chip-btn ${maxPrice === b.value ? 'selected' : ''}`}
                                                        onClick={() => setMaxPrice(b.value)}
                                                    >
                                                        {b.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="wizard-footer between">
                                            <button
                                                type="button"
                                                className="wizard-prev-btn"
                                                onClick={() => setCurrentStep(0)}
                                            >
                                                ← 이전
                                            </button>
                                            <button
                                                type="button"
                                                className="wizard-next-btn"
                                                onClick={() => setCurrentStep(2)}
                                            >
                                                다음 단계 →
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* CARD 3: 장르 & 추천 실행 */}
                                <div className="wizard-slide">
                                    <div className="wizard-card">
                                        <div className="wizard-card-header">
                                            <span className="step-tag">STEP 3 / 3</span>
                                            <h3>어떤 장르가 가장 끌리시나요?</h3>
                                        </div>

                                        <div className="genre-grid">
                                            {CATEGORY_OPTIONS.map((cat) => (
                                                <button
                                                    key={cat.label}
                                                    type="button"
                                                    className={`genre-card ${category === cat.value ? 'selected' : ''}`}
                                                    onClick={() => setCategory(cat.value)}
                                                >
                                                    <span className="genre-icon">{cat.icon}</span>
                                                    <strong>{cat.label}</strong>
                                                </button>
                                            ))}
                                        </div>

                                        <div className="wizard-footer between">
                                            <button
                                                type="button"
                                                className="wizard-prev-btn"
                                                onClick={() => setCurrentStep(1)}
                                            >
                                                ← 이전
                                            </button>
                                            <button
                                                type="button"
                                                className="ai-submit-btn"
                                                disabled={loading}
                                                onClick={handleRecommend}
                                            >
                                                {loading ? '🤖 AI 분석 중...' : '✨ AI 공연 3편 추천받기'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* 로딩 스피너 */}
                {loading && (
                    <div className="ai-loading-card">
                        <div className="ai-pulse-ring">🤖</div>
                        <h3>K-PASS 공연 데이터를 분석하고 있습니다</h3>
                        <p>조건에 맞는 공연을 추린 뒤 최적의 추천 이유를 작성 중입니다...</p>
                    </div>
                )}

                {/* 2. 결과 단계: 스포트라이트 카드 캐러셀 */}
                {hasSearched && !loading && (
                    <section className="result-carousel-section">
                        <div className="result-top-bar">
                            <div className="ai-summary-banner">
                                <span className="ai-bot-icon">🤖</span>
                                <p>{aiComment}</p>
                            </div>
                            <button
                                type="button"
                                className="reselect-btn"
                                onClick={handleResetWizard}
                            >
                                ↻ 조건 다시 고르기
                            </button>
                        </div>

                        {recommendations.length === 0 ? (
                            <div className="ai-empty-box">
                                <p>선택하신 조건에 일치하는 진행 중인 공연이 없습니다.</p>
                                <button type="button" className="wizard-next-btn" onClick={handleResetWizard}>
                                    조건 넓혀서 다시 찾기
                                </button>
                            </div>
                        ) : (
                            <>
                                <div className="spotlight-stage">
                                    {recommendations.length > 1 && (
                                        <button
                                            type="button"
                                            className="carousel-arrow left"
                                            onClick={handlePrevSlide}
                                            aria-label="이전 추천 공연"
                                        >
                                            ‹
                                        </button>
                                    )}

                                    <div className="spotlight-track">
                                        {recommendations.map((item, idx) => {
                                            const pos = getCardPosition(idx);
                                            return (
                                                <article
                                                    key={item.performanceId}
                                                    className={`spotlight-card pos-${pos}`}
                                                    onClick={() => {
                                                        if (pos === 'left') handlePrevSlide();
                                                        if (pos === 'right') handleNextSlide();
                                                    }}
                                                >
                                                    <div className="spotlight-badge">
                                                        AI PICK #{idx + 1}
                                                    </div>

                                                    <div className="spotlight-poster">
                                                        {item.posterUrl ? (
                                                            <img src={item.posterUrl} alt={item.title} />
                                                        ) : (
                                                            <div className="poster-fallback">🎭 K-PASS</div>
                                                        )}
                                                        <div className="poster-gradient" />
                                                    </div>

                                                    <div className="spotlight-body">
                                                        <span className="spotlight-meta">
                                                            {item.category} · {item.region}
                                                        </span>
                                                        <h4>{item.title}</h4>
                                                        <p className="spotlight-venue">{item.venue}</p>
                                                        <p className="spotlight-price">
                                                            {item.price ? `${item.price.toLocaleString()}원~` : '가격 상세확인'}
                                                        </p>

                                                        <div className="spotlight-reason">
                                                            <strong>💡 AI 추천 이유</strong>
                                                            <p>{item.reason}</p>
                                                        </div>

                                                        <button
                                                            type="button"
                                                            className="spotlight-cta"
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                handleGoDetail(item.performanceId);
                                                            }}
                                                        >
                                                            공연 상세 및 예매하기
                                                        </button>
                                                    </div>
                                                </article>
                                            );
                                        })}
                                    </div>

                                    {recommendations.length > 1 && (
                                        <button
                                            type="button"
                                            className="carousel-arrow right"
                                            onClick={handleNextSlide}
                                            aria-label="다음 추천 공연"
                                        >
                                            ›
                                        </button>
                                    )}
                                </div>

                                <div className="spotlight-dots">
                                    {recommendations.map((item, idx) => (
                                        <button
                                            key={item.performanceId}
                                            type="button"
                                            className={`dot-indicator ${activeSlide === idx ? 'active' : ''}`}
                                            onClick={() => setActiveSlide(idx)}
                                            aria-label={`${idx + 1}번 추천 카드`}
                                        />
                                    ))}
                                </div>
                            </>
                        )}
                    </section>
                )}
            </main>

            <Footer />
        </div>
    );
}