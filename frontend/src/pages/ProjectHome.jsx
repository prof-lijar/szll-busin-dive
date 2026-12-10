import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Award, BarChart3, Compass, ExternalLink, Github, MapPinned, Radio, X } from "lucide-react"
import { useEffect, useState } from "react"
import "./project-home.css"

const demos = [
  {
    number: "01",
    title: "도시의 접근성 사각지대를 찾다",
    description: "두리발 이동 수요와 무장애 시설 데이터를 겹쳐, 이동이 필요한 곳과 실제 지원이 부족한 곳을 지도 위에서 확인합니다.",
    label: "도시 분석 대시보드",
    href: "/dashboard-v2",
    image: "/dashboard-demo-thumbnail.jpg",
    icon: BarChart3,
  },
  {
    number: "02",
    title: "여행자의 다음 이동을 돕다",
    description: "접근 가능한 장소와 이동 정보를 바탕으로 부산 여행을 살펴보고, 나에게 맞는 일정을 계획하는 서비스 경험입니다.",
    label: "여행자 서비스",
    href: "/main/home",
    image: "/traveler-demo-thumbnail.jpg",
    icon: Compass,
  },
]

const team = [
  { name: "LI JAR", role: "SOFTWARE ENGINEERING · AI RESEARCH", focus: "AI agent engineering, system architecture, data workflows", links: [{ label: "GitHub", href: "https://github.com/prof-lijar" }, { label: "Portfolio", href: "https://lijar.skilaxy.com/" }] },
  { name: "Lee Seungyeon", role: "PLANNING · DEVELOPMENT · DESIGN", focus: "Front-end behavior, visual direction, user flows", links: [{ label: "GitHub", href: "https://github.com/SeungYeon04" }] },
  { name: "Lieng Hongky", role: "DEVELOPMENT · AI", focus: "AI prototyping, media processing, feature integration", links: [{ label: "GitHub", href: "https://github.com/lienghongky/" }, { label: "Portfolio", href: "https://hongky.netlify.app/" }] },
  { name: "Zin Ko Naing", role: "DEVELOPMENT · PLATFORM", focus: "Platform engineering, service integration, reliability", links: [{ label: "Portfolio", href: "https://devzinko.site/" }] },
]

const eventPhotos = [
  { src: "/dive-gallery-01.jpg", title: "대상 수상 순간", detail: "부산광역시장상 · DIVE 2026" },
  { src: "/dive-gallery-02.jpg", title: "DIVE 2026 현장", detail: "부산 벡스코 · 해커톤 참가자들" },
  { src: "/dive-gallery-03.jpg", title: "함께한 참가자들", detail: "DIVE 2026 오프닝" },
  { src: "/dive-gallery-04.jpg", title: "행사장의 에너지", detail: "DIVE 2026 현장 스케치" },
  { src: "/dive-gallery-05.jpg", title: "발표 무대", detail: "DIVE 2026 팀 발표" },
  { src: "/dive-gallery-06.jpg", title: "프로젝트 발표", detail: "SZLL Way · 최종 발표" },
  { src: "/dive-gallery-07.jpg", title: "발표를 마치고", detail: "팀과 함께한 무대" },
  { src: "/dive-gallery-08.jpg", title: "현장에서 나눈 이야기", detail: "DIVE 2026 팀 세션" },
  { src: "/dive-gallery-09.jpg", title: "해커톤 현장", detail: "DIVE 2026 · BEXCO" },
]

export default function ProjectHome() {
  const [activeGalleryPage, setActiveGalleryPage] = useState(0)
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [activeSlide, setActiveSlide] = useState(0)
  const galleryPages = [eventPhotos.slice(0, 6), eventPhotos.slice(3, 9)]
  const showGalleryPage = (direction) => setActiveGalleryPage((current) => (current + direction + galleryPages.length) % galleryPages.length)
  const showSlide = (direction) => setActiveSlide((current) => (current + direction + 25) % 25)

  useEffect(() => {
    if (!selectedPhoto) return undefined
    const onKeyDown = (event) => event.key === "Escape" && setSelectedPhoto(null)
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [selectedPhoto])

  return (
    <main className="project-site">
      <header className="project-nav">
        <a className="project-wordmark" href="/" aria-label="SZLL Way home"><span>SZLL</span><i>WAY</i></a>
        <nav aria-label="주요 메뉴">
          <a href="#story">프로젝트</a><a href="#presentation">발표</a><a href="#demos">데모</a><a href="#team">팀</a>
        </nav>
        <a className="nav-award" href="https://www.dxchallenge.co.kr/dive-2026" target="_blank" rel="noreferrer">DIVE 2026 <ArrowUpRight size={15}/></a>
      </header>

      <section className="project-hero">
        <div className="hero-photo" aria-hidden="true" />
        <div className="hero-shade" aria-hidden="true" />
        <div className="hero-collage" aria-label="SZLL Way award and project previews">
          <img className="hero-photo-award" src="/dive-gallery-01.jpg" alt="SZLL team accepting the DIVE 2026 grand prize"/>
          <span className="hero-grand-prize"><Award size={15}/> GRAND PRIZE</span>
          <img className="hero-photo-dashboard" src="/dashboard-demo-thumbnail.jpg" alt="SZLL Way accessibility analysis dashboard"/>
          <img className="hero-photo-traveler" src="/traveler-demo-thumbnail.jpg" alt="SZLL Way barrier-free travel app"/>
        </div>
        <div className="hero-copy">
          <div className="hero-eyebrow"><span className="live-dot"/> DIVE 2026 · BUSAN</div>
          <p className="hero-brand">SZLL WAY <span>/ 이동의 장벽을 낮추다</span></p>
          <h1>누구나 갈 수 있는 도시를<br/><em>데이터로 그립니다.</em></h1>
          <p className="hero-description">교통약자 이동 수요와 무장애 인프라를 연결해,<br className="desktop-break"/> 도시의 접근성 사각지대를 발견하는 프로젝트.</p>
          <a className="hero-cta" href="#demos">프로젝트 둘러보기 <ArrowDown size={17}/></a>
        </div>
        <div className="hero-bottom"><span>BUSAN · SONGJEONG</span><span>GRAND PRIZE <Award size={14}/></span></div>
        <div className="hero-coordinate">35°10′N<br/>129°12′E</div>
      </section>

      <section className="story-section" id="story">
        <div className="section-kicker"><span>01</span> THE PROJECT</div>
        <div className="story-layout">
          <h2>이동 데이터와<br/>도시 인프라,<br/><em>한 장의 지도에서.</em></h2>
          <div className="story-body">
            <p>무장애 시설이 있어도, 필요한 순간에 닿지 못하면 충분하지 않습니다. SZLL Way는 부산 송정동의 특별교통수단 ‘두리발’ 하차 데이터와 화장실·주차장·엘리베이터 등 접근성 시설을 함께 살펴봅니다.</p>
            <p>수요와 시설의 간격을 시각화해 접근성 사각지대를 찾고, 분석 결과를 여행자의 실제 이동 경험으로 연결합니다.</p>
            <div className="story-facts"><div><MapPinned/><span>대상 지역<strong>부산 해운대구 송정동</strong></span></div><div><Radio/><span>분석 관점<strong>이동 수요 × 접근성 인프라</strong></span></div></div>
          </div>
        </div>
      </section>

      <section className="presentation-section" id="presentation">
        <div className="presentation-heading"><div className="section-kicker"><span>02</span> THE PRESENTATION</div><h2>프로젝트를 슬라이드로 만나보세요.</h2><p>문제 정의부터 데이터 분석, 실제 구현 결과까지 25장의 발표 자료를 순서대로 살펴보세요.</p></div>
        <div className="presentation-stage">
          <div className="presentation-count"><span>{String(activeSlide + 1).padStart(2, "0")}</span><i>/</i>25</div>
          <button type="button" className="presentation-arrow presentation-prev" aria-label="이전 슬라이드" onClick={() => showSlide(-1)}><ArrowLeft size={20}/></button>
          <img key={activeSlide} className="presentation-slide" src={`/presentation-slides/slide-${String(activeSlide + 1).padStart(2, "0")}.jpg`} alt={`SZLL 발표 자료 ${activeSlide + 1}번 슬라이드`} />
          <button type="button" className="presentation-arrow presentation-next" aria-label="다음 슬라이드" onClick={() => showSlide(1)}><ArrowRight size={20}/></button>
        </div>
        <div className="presentation-progress" aria-hidden="true"><span style={{ width: `${((activeSlide + 1) / 25) * 100}%` }}/></div>
        <div className="presentation-controls"><span>SLIDE {String(activeSlide + 1).padStart(2, "0")} OF 25</span><div><button type="button" onClick={() => showSlide(-1)}>이전</button><button type="button" onClick={() => showSlide(1)}>다음 슬라이드 <ArrowRight size={15}/></button></div></div>
      </section>

      <section className="demo-section" id="demos">
        <div className="demo-heading"><div><div className="section-kicker"><span>03</span> EXPLORE THE WORK</div><h2>직접 경험해 보세요.</h2></div><div className="demo-heading-side"><p>데이터 분석부터 여행자 화면까지,<br/>프로젝트의 두 가지 모습을 담았습니다.</p><a className="github-project-link" href="https://github.com/prof-lijar/szll-busin-dive" target="_blank" rel="noreferrer"><Github size={17}/> GitHub 저장소 <ArrowUpRight size={15}/></a></div></div>
        <div className="demo-list">{demos.map(({ number, title, description, label, href, image, icon: Icon }) => <a className={`demo-row demo-${number}`} href={href} target="_blank" rel="noopener noreferrer" key={number}>
          <div className="demo-image"><img src={image} alt=""/><div className="image-overlay"/><div className="demo-image-ui"><span>{number} / LIVE DEMO</span><Icon size={24}/></div><div className="demo-visual-label">{number === "01" ? "ACCESSIBILITY GAP" : "BARRIER-FREE BUSAN"}</div></div>
          <div className="demo-copy"><div className="demo-meta"><span>{label}</span><span>{number}</span></div><h3>{title}</h3><p>{description}</p><span className="demo-link">데모 열기 <ArrowUpRight size={16}/></span></div>
        </a>)}</div>
      </section>

      <section className="team-section" id="team">
        <div className="team-heading">
          <div><div className="section-kicker"><span>04</span> THE TEAM</div><h2>네 사람이 함께,<br/>하나의 결과를.</h2></div>
          <p>기획부터 AI, 제품 경험과 플랫폼까지.<br/>각자의 전문성을 모아 SZLL Way를 만들었습니다.</p>
        </div>
        <div className="team-roster">{team.map((member, index) => <article className="team-member" key={member.name}>
          <span className="team-index">0{index + 1}</span>
          <div className="team-member-heading"><h3>{member.name}</h3><span className="team-role">{member.role}</span><div className="team-links">{member.links.map((link) => <a key={link.label} href={link.href} target="_blank" rel="noreferrer">{link.label}<ArrowUpRight size={12}/></a>)}</div></div>
          <p>{member.focus}</p>
          <span className="team-mark" aria-hidden="true">SZ</span>
        </article>)}</div>
      </section>

      <section className="gallery-section" id="gallery">
        <div className="gallery-heading"><div className="section-kicker"><span>05</span> DIVE 2026 · MOMENTS</div><h2>현장의 순간들.</h2></div>
        <div className="gallery-window" aria-live="polite"><div className="gallery-track" style={{ transform: `translateX(-${activeGalleryPage * 100}%)` }}>{galleryPages.map((page, pageIndex) => <div className="gallery-page" key={pageIndex} aria-hidden={activeGalleryPage !== pageIndex}>{page.map((photo) => <button type="button" className="gallery-tile" key={photo.src} onClick={() => setSelectedPhoto(photo)} aria-label={`사진 확대: ${photo.title}`}><img src={photo.src} alt=""/><span className="gallery-tile-caption">{photo.title}</span></button>)}</div>)}</div>
          <button type="button" className="gallery-arrow gallery-arrow-left" aria-label="이전 사진 묶음" onClick={() => showGalleryPage(-1)}><ArrowLeft size={27}/></button>
          <button type="button" className="gallery-arrow gallery-arrow-right" aria-label="다음 사진 묶음" onClick={() => showGalleryPage(1)}><ArrowRight size={27}/></button>
        </div>
      </section>
      {selectedPhoto && <div className="photo-lightbox" role="dialog" aria-modal="true" aria-label={selectedPhoto.title} onClick={() => setSelectedPhoto(null)}>
        <button type="button" className="lightbox-close" aria-label="사진 닫기" onClick={() => setSelectedPhoto(null)}><X size={26}/></button>
        <img src={selectedPhoto.src} alt={selectedPhoto.title} onClick={(event) => event.stopPropagation()}/>
        <p>{selectedPhoto.title}</p>
      </div>}

      <section className="award-section">
        <Award size={22}/><div><span>DIVE 2026 · BUSAN</span><h2>대상, 그 다음을 향해.</h2><p>대상 수상 프로젝트 SZLL Way. 접근성 있는 도시 경험을 계속 만들어갑니다.</p></div>
        <a href="https://www.dxchallenge.co.kr/dive-2026" target="_blank" rel="noreferrer">행사 공식 사이트 <ExternalLink size={16}/></a>
      </section>

      <footer className="project-footer" id="links"><a className="project-wordmark" href="/">SZLL<i>WAY</i></a><span>부산의 이동을 더 가깝게.</span><a href="https://www.dxchallenge.co.kr/dive-2026" target="_blank" rel="noreferrer">DIVE 2026 <ArrowUpRight size={15}/></a><small>© 2026 SZLL Way · DIVE Busan</small></footer>
    </main>
  )
}
