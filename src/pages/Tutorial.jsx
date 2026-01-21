import Header from '../components/Layout/Header';
import Footer from '../components/Layout/Footer';
import NewsTicker from '../components/News/NewsTicker';
import TutorialSection from '../components/Tutorial/TutorialSection';

const TutorialPage = () => {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <NewsTicker />
      <Header />
      
      <main className="flex-1">
        <TutorialSection />
      </main>

      <Footer />
    </div>
  );
};

export default TutorialPage;
