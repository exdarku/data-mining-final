import { useState } from 'react';
import FileUpload from './components/FileUpload';
import DataPreview from './components/DataPreview';
import DataStatistics from './components/DataStatistics';
import DataCleaning from './components/DataCleaning';
import DataVisualization from './components/DataVisualization';
import './App.css';

function App() {
  const [uploadedData, setUploadedData] = useState(null);
  const [cleanedData, setCleanedData] = useState(null);
  const [activeTab, setActiveTab] = useState('upload');

  const handleDataUploaded = (data) => {
    setUploadedData(data);
    setCleanedData(null);
    setActiveTab('preview');
  };

  const handleDataCleaned = (data) => {
    setCleanedData(data);
    setActiveTab('preview');
  };

  const currentData = cleanedData || uploadedData;

  return (
    <div className="app">
      <header className="app-header">
        <h1>CSV Data Visualizer</h1>
        <p>Upload, analyze, clean and visualize your CSV data</p>
      </header>

      <nav className="tabs">
        <button
          className={activeTab === 'upload' ? 'active' : ''}
          onClick={() => setActiveTab('upload')}
        >
          Upload
        </button>
        {currentData && (
          <>
            <button
              className={activeTab === 'preview' ? 'active' : ''}
              onClick={() => setActiveTab('preview')}
            >
              Preview
            </button>
            <button
              className={activeTab === 'statistics' ? 'active' : ''}
              onClick={() => setActiveTab('statistics')}
            >
              Statistics
            </button>
            <button
              className={activeTab === 'cleaning' ? 'active' : ''}
              onClick={() => setActiveTab('cleaning')}
            >
              Data Cleaning
            </button>
            <button
              className={activeTab === 'visualization' ? 'active' : ''}
              onClick={() => setActiveTab('visualization')}
            >
              Visualization
            </button>
          </>
        )}
      </nav>

      <main className="main-content">
        {activeTab === 'upload' && (
          <FileUpload onDataUploaded={handleDataUploaded} />
        )}

        {activeTab === 'preview' && currentData && (
          <DataPreview data={currentData} />
        )}

        {activeTab === 'statistics' && currentData && (
          <DataStatistics analysis={currentData.analysis} />
        )}

        {activeTab === 'cleaning' && currentData && (
          <DataCleaning
            data={currentData}
            onDataCleaned={handleDataCleaned}
          />
        )}

        {activeTab === 'visualization' && currentData && (
          <DataVisualization data={currentData} />
        )}
      </main>
    </div>
  );
}

export default App;
