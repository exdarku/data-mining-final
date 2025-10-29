import { useState } from 'react';
import axios from 'axios';
import './DataCleaning.css';

const DataCleaning = ({ data, onDataCleaned }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [options, setOptions] = useState({
    fillMissingValues: false,
    removeMissingRows: false,
    removeOutliers: false,
    numericStrategy: 'mean',
    textStrategy: 'mode',
  });
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [previewChanges, setPreviewChanges] = useState(null);

  const handleOptionChange = (key, value) => {
    setOptions((prev) => ({ ...prev, [key]: value }));
  };

  const handlePreviewChanges = () => {
    if (!options.fillMissingValues && !options.removeMissingRows && !options.removeOutliers) {
      setError('Please select at least one cleaning option');
      return;
    }
    setShowConfirmation(true);
  };

  const handleConfirmCleaning = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('http://localhost:3001/api/clean', {
        filepath: data.filepath,
        options,
      });

      setPreviewChanges(response.data.changes);
      onDataCleaned(response.data);
      setShowConfirmation(false);
    } catch (err) {
      console.error('Cleaning error:', err);
      setError(err.response?.data?.error || 'Failed to clean data');
    } finally {
      setLoading(false);
    }
  };

  const hasRecommendations = data.analysis?.cleaningRecommendations?.length > 0;

  return (
    <div className="data-cleaning">
      <div className="cleaning-header">
        <h2>Data Cleaning</h2>
        <p>Select cleaning options to preprocess your data</p>
      </div>

      {hasRecommendations && (
        <div className="recommendations-alert">
          <svg
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            width="24"
            height="24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <div>
            <strong>Issues found in your data:</strong>
            <ul>
              {data.analysis.cleaningRecommendations.map((rec, idx) => (
                <li key={idx}>
                  {rec.column}: {rec.count} {rec.type.replace('_', ' ')}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="cleaning-options">
        <div className="option-section">
          <label className="option-label">
            <input
              type="checkbox"
              checked={options.fillMissingValues}
              onChange={(e) => handleOptionChange('fillMissingValues', e.target.checked)}
            />
            <span className="option-title">Fill Missing Values</span>
          </label>
          <p className="option-description">
            Replace missing values with calculated values
          </p>

          {options.fillMissingValues && (
            <div className="sub-options">
              <div className="sub-option">
                <label>Numeric columns:</label>
                <select
                  value={options.numericStrategy}
                  onChange={(e) => handleOptionChange('numericStrategy', e.target.value)}
                >
                  <option value="mean">Fill with Mean</option>
                  <option value="median">Fill with Median</option>
                  <option value="zero">Fill with Zero</option>
                </select>
              </div>
              <div className="sub-option">
                <label>Text columns:</label>
                <select
                  value={options.textStrategy}
                  onChange={(e) => handleOptionChange('textStrategy', e.target.value)}
                >
                  <option value="mode">Fill with Most Common Value</option>
                </select>
              </div>
            </div>
          )}
        </div>

        <div className="option-section">
          <label className="option-label">
            <input
              type="checkbox"
              checked={options.removeMissingRows}
              onChange={(e) => handleOptionChange('removeMissingRows', e.target.checked)}
            />
            <span className="option-title">Remove Rows with Missing Values</span>
          </label>
          <p className="option-description">
            Delete all rows that contain any missing values
          </p>
        </div>

        <div className="option-section">
          <label className="option-label">
            <input
              type="checkbox"
              checked={options.removeOutliers}
              onChange={(e) => handleOptionChange('removeOutliers', e.target.checked)}
            />
            <span className="option-title">Remove Outliers</span>
          </label>
          <p className="option-description">
            Remove extreme values using IQR method (1.5 * IQR)
          </p>
        </div>
      </div>

      {error && (
        <div className="error-message">
          <svg
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            width="20"
            height="20"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          {error}
        </div>
      )}

      {previewChanges && (
        <div className="changes-preview">
          <h3>Changes Applied:</h3>
          <ul>
            {previewChanges.map((change, idx) => (
              <li key={idx}>
                {change.type === 'fill_missing' && (
                  <>
                    Filled {change.count} missing values in <strong>{change.column}</strong> using{' '}
                    <strong>{change.method}</strong>
                  </>
                )}
                {change.type === 'remove_rows' && (
                  <>
                    Removed {change.count} rows due to <strong>{change.reason}</strong>
                  </>
                )}
                {change.type === 'remove_outliers' && (
                  <>
                    Removed {change.count} outliers from <strong>{change.column}</strong>
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="cleaning-actions">
        <button
          className="btn-primary"
          onClick={handlePreviewChanges}
          disabled={loading}
        >
          Preview Changes
        </button>
      </div>

      {showConfirmation && (
        <div className="confirmation-modal">
          <div className="modal-content">
            <h3>Confirm Data Cleaning</h3>
            <p>Are you sure you want to apply these cleaning operations?</p>
            <ul>
              {options.fillMissingValues && <li>Fill missing values</li>}
              {options.removeMissingRows && <li>Remove rows with missing values</li>}
              {options.removeOutliers && <li>Remove outliers</li>}
            </ul>
            <p className="warning">
              This will create a new cleaned dataset. Your original data will remain unchanged.
            </p>
            <div className="modal-actions">
              <button
                className="btn-secondary"
                onClick={() => setShowConfirmation(false)}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                className="btn-primary"
                onClick={handleConfirmCleaning}
                disabled={loading}
              >
                {loading ? 'Cleaning...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataCleaning;
