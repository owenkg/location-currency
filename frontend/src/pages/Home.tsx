import { useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiService } from '../services/api';
import type { Country } from '../types';

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [countries, setCountries] = useState<Country[]>([]);
  const [usdAmount, setUsdAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;

    setError('');
    setLoading(true);

    try {
      const countryData = await apiService.getCountry(searchTerm.trim());
      const country: Country = {
        fullName: countryData.fullName,
        population: countryData.population,
        currencies: countryData.currencies,
      };

      // Check if country already exists
      if (countries.some((c) => c.fullName === country.fullName)) {
        setError('Country already in list');
      } else {
        setCountries([...countries, country]);
        setSearchTerm('');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch country');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    apiService.setToken(null);
    navigate('/login');
  };

  const removeCountry = (fullName: string) => {
    setCountries(countries.filter((c) => c.fullName !== fullName));
  };

  const formatNumber = (num: number): string => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  const calculateConvertedAmount = (
    usdAmount: number,
    exchangeRate: number | null,
  ): string => {
    if (!exchangeRate) return 'N/A';
    return formatNumber(usdAmount * exchangeRate);
  };

  const formatExchangeRate = (exchangeRate: number | null): string => {
    if (!exchangeRate) return 'N/A';
    return exchangeRate.toFixed(4);
  };

  return (
    <div className="container mt-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Country Currency Converter</h1>
        <button className="btn btn-outline-secondary" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Search Country</h5>
              {error && (
                <div className="alert alert-danger" role="alert">
                  {error}
                </div>
              )}
              <form onSubmit={handleSearch}>
                <div className="input-group mb-3">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Enter country name"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    disabled={loading}
                  />
                  <button
                    className="btn btn-primary"
                    type="submit"
                    disabled={loading || !searchTerm.trim()}
                  >
                    {loading ? 'Searching...' : 'Add'}
                  </button>
                </div>
              </form>

              <div className="mb-3">
                <label htmlFor="usdAmount" className="form-label">
                  Amount in USD
                </label>
                <input
                  type="number"
                  className="form-control"
                  id="usdAmount"
                  placeholder="Enter USD amount"
                  value={usdAmount}
                  onChange={(e) => setUsdAmount(e.target.value)}
                  min="0"
                  step="0.01"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title">Countries ({countries.length})</h5>
              {countries.length === 0 ? (
                <p className="text-muted">No countries added yet.</p>
              ) : (
                <div className="list-group">
                  {countries.map((country) => (
                    <div key={country.fullName} className="list-group-item">
                      <div className="d-flex justify-content-between align-items-start">
                        <div className="flex-grow-1">
                          <h6 className="mb-1">{country.fullName}</h6>
                          <p className="mb-1 text-muted small">
                            Population: {formatNumber(country.population)}
                          </p>
                          {country.currencies.length > 0 && (
                            <div>
                              {country.currencies.map((currency) => (
                                <div key={currency.code}>
                                  <p className="mb-1 text-muted small">
                                    1 USD ={' '}
                                    {formatExchangeRate(
                                      currency.exchangeRateToUSD,
                                    )}{' '}
                                    {currency.code}
                                  </p>
                                  <div className="small">
                                    <strong>{currency.code}</strong> (
                                    {currency.name})
                                    {usdAmount && (
                                      <span className="ms-2">
                                        ={' '}
                                        {calculateConvertedAmount(
                                          parseFloat(usdAmount) || 0,
                                          currency.exchangeRateToUSD,
                                        )}{' '}
                                        {currency.code}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        <button
                          className="btn btn-sm btn-outline-danger ms-2"
                          onClick={() => removeCountry(country.fullName)}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
