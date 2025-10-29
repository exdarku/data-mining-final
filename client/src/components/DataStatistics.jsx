import './DataStatistics.css';

const DataStatistics = ({ analysis }) => {
  const columns = Object.entries(analysis.columns);

  return (
    <div className="data-statistics">
      <div className="statistics-header">
        <h2>Data Statistics</h2>
        <div className="summary-cards">
          <div className="summary-card">
            <div className="card-icon">📊</div>
            <div className="card-content">
              <div className="card-label">Total Rows</div>
              <div className="card-value">{analysis.rowCount.toLocaleString()}</div>
            </div>
          </div>
          <div className="summary-card">
            <div className="card-icon">📋</div>
            <div className="card-content">
              <div className="card-label">Total Columns</div>
              <div className="card-value">{analysis.columnCount}</div>
            </div>
          </div>
          <div className="summary-card">
            <div className="card-icon">⚠️</div>
            <div className="card-content">
              <div className="card-label">Needs Cleaning</div>
              <div className="card-value">{analysis.needsCleaning ? 'Yes' : 'No'}</div>
            </div>
          </div>
        </div>
      </div>

      {analysis.needsCleaning && analysis.cleaningRecommendations.length > 0 && (
        <div className="recommendations-section">
          <h3>Cleaning Recommendations</h3>
          <div className="recommendations-list">
            {analysis.cleaningRecommendations.map((rec, idx) => (
              <div key={idx} className="recommendation-card">
                <div className="rec-header">
                  <span className={`rec-type ${rec.type}`}>
                    {rec.type.replace('_', ' ').toUpperCase()}
                  </span>
                  <span className="rec-column">{rec.column}</span>
                </div>
                <div className="rec-body">
                  <div className="rec-count">
                    {rec.count} {rec.type === 'missing_values' ? 'missing values' : 'outliers'}
                  </div>
                  <div className="rec-suggestion">{rec.suggestion}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="columns-statistics">
        <h3>Column Statistics</h3>
        <div className="columns-grid">
          {columns.map(([colName, stats]) => (
            <div key={colName} className="column-card">
              <div className="column-header">
                <h4>{colName}</h4>
                <span className={`data-type ${stats.dataType}`}>
                  {stats.dataType}
                </span>
              </div>

              <div className="column-stats">
                <div className="stat-row">
                  <span className="stat-label">Missing Values:</span>
                  <span className="stat-value">
                    {stats.missingCount} ({stats.missingPercentage}%)
                  </span>
                </div>
                <div className="stat-row">
                  <span className="stat-label">Unique Values:</span>
                  <span className="stat-value">{stats.uniqueCount}</span>
                </div>

                {stats.dataType === 'numeric' && (
                  <>
                    <div className="stat-row">
                      <span className="stat-label">Min:</span>
                      <span className="stat-value">{stats.min}</span>
                    </div>
                    <div className="stat-row">
                      <span className="stat-label">Max:</span>
                      <span className="stat-value">{stats.max}</span>
                    </div>
                    <div className="stat-row">
                      <span className="stat-label">Mean:</span>
                      <span className="stat-value">{stats.mean}</span>
                    </div>
                    <div className="stat-row">
                      <span className="stat-label">Median:</span>
                      <span className="stat-value">{stats.median}</span>
                    </div>
                  </>
                )}

                {stats.dataType === 'text' && stats.topValues && (
                  <div className="top-values">
                    <div className="stat-label">Top Values:</div>
                    <ul className="top-values-list">
                      {stats.topValues.slice(0, 3).map((item, idx) => (
                        <li key={idx}>
                          {item.value}: {item.count}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DataStatistics;
