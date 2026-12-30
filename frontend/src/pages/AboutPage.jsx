import { Link } from 'react-router-dom';
import { Target, Eye, Compass, Leaf, ChevronRight, ExternalLink, Landmark, Calendar, Banknote, Building2, ShieldCheck } from 'lucide-react';
import OurTeam from '../components/sections/OurTeam';
import { useSeo } from '../hooks/useSeo';
import './AboutPage.css';

const PROJECT_FACTS = [
  { icon: Landmark,   label: 'World Bank Project ID',   value: 'P160865' },
  { icon: Banknote,   label: 'Financing',                value: 'IDA Credit No. 70570-NG' },
  { icon: Banknote,   label: 'Total Project Financing',  value: 'US$500 million' },
  { icon: Calendar,   label: 'Board Approval Date',      value: '18 March 2022' },
  { icon: Calendar,   label: 'Effectiveness Date',       value: '18 December 2022' },
  { icon: Calendar,   label: 'Closing Date',              value: '31 March 2028' },
  { icon: ShieldCheck, label: 'Project Duration',         value: '6 years' },
  { icon: Building2,  label: 'Borrower',                  value: 'Federal Republic of Nigeria' },
];

export default function AboutPage() {
  useSeo({
    title: 'About the Project | LPRES Kwara State',
    description: "Learn about the L-PRES project's background, mission, vision, and the Kwara State Coordinator's message.",
  });

  return (
    <div className="ap">

      {/* Page Hero */}
      <div className="ap__hero">
        <div className="ap__hero-bg" />
        <div className="container ap__hero-inner">
          <nav className="ap__breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <span>About</span>
          </nav>
          <h1 className="ap__hero-title">About Kwara L-PRES</h1>
          <p className="ap__hero-sub">
            A strategic initiative transforming livestock production across Kwara State
          </p>
        </div>
      </div>

      {/* About L-PRES */}
      <section className="ap__section ap__section--light">
        <div className="container">
          <div className="ap__two-col">
            <div className="ap__text-block">
              <span className="section-label dark">About the Project</span>
              <h2 className="ap__section-title">Kwara State L-PRES</h2>
              <p>
                The Kwara State Livestock Productivity and Resilience Support (L-PRES) Project is a
                strategic initiative aimed at transforming the livestock sector through investments
                that improve productivity, strengthen resilience, and promote commercialisation
                across key livestock value chains.
              </p>
              <p>
                The project is implemented across the sixteen (16) Local Government Areas of Kwara
                State, covering Kwara Central, Kwara North, and Kwara South Senatorial Districts.
                Its priority value chains are cattle (beef and dairy), sheep, and goats.
              </p>
              <p>
                Kwara State L-PRES supports interventions that address some of the most critical
                challenges affecting livestock production, including low productivity, inadequate
                access to infrastructure and services, resource-based conflicts, limited market
                opportunities, and the growing impact of climate change on livestock-dependent
                livelihoods.
              </p>
            </div>
            <div className="ap__text-block">
              <p>
                Through investments in livestock infrastructure, animal health services, capacity
                building, innovation, value chain development, and conflict mitigation, the project
                seeks to create an enabling environment for sustainable livestock production and
                agribusiness growth.
              </p>
              <p>
                The project works closely with livestock producers, pastoralist communities, farmer
                groups, private sector actors, traditional institutions, development partners, and
                relevant government agencies to promote inclusive participation and ensure that
                interventions respond to the needs of stakeholders across the livestock sector.
              </p>
              <p>
                By strengthening livestock production systems and supporting value chain development,
                Kwara State L-PRES contributes to improved livelihoods, enhanced food security, job
                creation, economic growth, and sustainable development across the state.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PDO */}
      <section className="ap__section ap__section--dark">
        <div className="container">
          <div className="ap__pdo-wrap">
            <div className="ap__pdo-icon"><Target size={28} /></div>
            <div className="ap__pdo-body">
              <span className="ap__pdo-label">Project Development Objective</span>
              <h2 className="ap__pdo-title">Our Development Goal</h2>
              <blockquote className="ap__pdo-quote">
                "The Project Development Objective is to improve livestock productivity, resilience
                and commercialisation of selected value chains and strengthen the country's capacity
                to respond to an eligible crisis or emergency."
              </blockquote>
              <p className="ap__pdo-sub">
                In Kwara State, this objective is pursued through strategic investments that
                strengthen livestock value chains, improve access to infrastructure and services,
                promote innovation and technology adoption, support private sector participation,
                enhance conflict mitigation mechanisms, and build the capacity of livestock
                producers and institutions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Transparency & Financing */}
      <section className="ap__section ap__section--light" id="project-facts">
        <div className="container">
          <div className="text-center" style={{ marginBottom: 40 }}>
            <span className="section-label dark">Transparency &amp; Financing</span>
            <h2 className="ap__section-title ap__section-title--center">Project Facts at a Glance</h2>
            <p className="section-subtitle mx-auto text-center">
              Kwara L-PRES is implemented under a national, World Bank-financed programme.
              These figures are published so donors, researchers, and the public can verify
              the project independently.
            </p>
          </div>

          <div className="ap__facts-grid">
            {PROJECT_FACTS.map((f) => (
              <div key={f.label} className="ap__fact-card">
                <div className="ap__fact-icon"><f.icon size={17} /></div>
                <div>
                  <div className="ap__fact-label">{f.label}</div>
                  <div className="ap__fact-value">{f.value}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="ap__facts-agencies">
            <h3>Implementing Agencies</h3>
            <ul>
              <li><strong>Federal Ministry of Livestock Development</strong> — national policy direction and oversight, through the National Coordination Office.</li>
              <li><strong>Kwara State Government</strong> — state-level implementation, through the State Project Management Unit.</li>
              <li><strong>World Bank</strong> — financing and implementation supervision, through the International Development Association (IDA).</li>
            </ul>
          </div>

          <a
            href="https://projects.worldbank.org/en/projects-operations/project-detail/P160865"
            target="_blank"
            rel="noopener noreferrer"
            className="ap__facts-verify"
          >
            Verify this project on the World Bank's official project database
            <ExternalLink size={14} />
          </a>
        </div>
      </section>

      {/* Strategic Message */}
      <section className="ap__section ap__section--accent">
        <div className="container">
          <div className="ap__strategic">
            <span className="section-label dark">Strategic Message</span>
            <h2 className="ap__section-title ap__section-title--center">
              Sustainable Feed. Sustainable Growth.
            </h2>
            <div className="ap__strategic-body">
              <Leaf size={40} className="ap__leaf-icon" />
              <p>
                Kwara L-PRES recognizes that sustainable livestock development begins with
                sustainable feed resources. By making pasture and fodder development a cornerstone
                of its intervention strategy, the project aims to increase livestock productivity,
                reduce conflicts, enhance climate resilience, create rural employment, and transform
                livestock production into a more profitable and sustainable enterprise.
              </p>
              <p>
                In simple terms, when livestock producers have reliable access to feed, animal
                productivity increases, incomes improve, and conflicts over grazing resources
                decline.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Vision + Mission */}
      <section className="ap__section ap__section--light">
        <div className="container">
          <div className="text-center" style={{ marginBottom: 48 }}>
            <span className="section-label dark">Direction</span>
            <h2 className="ap__section-title ap__section-title--center">Vision &amp; Mission</h2>
          </div>
          <div className="ap__vm-grid">
            <div className="ap__vm-card ap__vm-card--vision">
              <div className="ap__vm-icon"><Eye size={28} /></div>
              <h3>Our Vision</h3>
              <p>
                A productive, resilient, and commercially viable livestock sector driving
                Kwara State's economic growth and food security.
              </p>
            </div>
            <div className="ap__vm-card ap__vm-card--mission">
              <div className="ap__vm-icon"><Compass size={28} /></div>
              <h3>Our Mission</h3>
              <p>
                Improving livestock productivity, resilience, and commercialisation through
                strategic investments, inclusive partnerships, and evidence-based interventions
                across Kwara State.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Team */}
      <OurTeam />

      {/* CTA row */}
      <section className="ap__section ap__section--cta">
        <div className="container ap__cta-row">
          <div>
            <h3 className="ap__cta-title">Explore Our Programmes</h3>
            <p className="ap__cta-sub">See how L-PRES is delivering results across Kwara State.</p>
          </div>
          <div className="ap__cta-btns">
            <Link to="/programs" className="btn btn-primary">View Programmes</Link>
            <Link to="/impact" className="btn btn-outline ap__btn-outline">See Impact</Link>
          </div>
        </div>
      </section>

    </div>
  );
}
