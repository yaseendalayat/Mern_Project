import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileSpreadsheet, Upload, User } from 'lucide-react';
import axios from 'axios';
import Navbar from '../components/Navbar';

interface Agent {
  _id: string;
  name: string;
  email: string;
}

interface ListItem {
  firstName: string;
  phone: string;
  notes: string;
}

interface List {
  _id: string;
  agentId: Agent;
  items: ListItem[];
  uploadedAt: string;
}

const Lists: React.FC = () => {
  const [lists, setLists] = useState<List[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedList, setExpandedList] = useState<string | null>(null);
  
  useEffect(() => {
    fetchLists();
  }, []);
  
  const fetchLists = async () => {
    try {
      setLoading(true);
      const res = await axios.get('http://localhost:5000/api/lists');
      setLists(res.data);
      setError('');
    } catch (err: any) {
      setError('Failed to fetch lists');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  
  const toggleExpand = (listId: string) => {
    if (expandedList === listId) {
      setExpandedList(null);
    } else {
      setExpandedList(listId);
    }
  };
  
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };
  
  return (
    <div>
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Distributed Lists</h1>
          <Link
            to="/lists/upload"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            <Upload className="mr-2 h-5 w-5" />
            Upload New List
          </Link>
        </div>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-4" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}
        
        {loading ? (
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>
        ) : lists.length === 0 ? (
          <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6 text-center">
            <p className="text-gray-500">No lists found. Upload a CSV file to distribute lists to agents.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {lists.map((list) => (
              <div key={list._id} className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
                  <div>
                    <h3 className="text-lg leading-6 font-medium text-gray-900 flex items-center">
                      <User className="mr-2 h-5 w-5 text-blue-500" />
                      {list.agentId.name}
                    </h3>
                    <p className="mt-1 max-w-2xl text-sm text-gray-500">
                      {list.agentId.email} • {list.items.length} items • Uploaded on {formatDate(list.uploadedAt)}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleExpand(list._id)}
                    className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    {expandedList === list._id ? 'Hide Items' : 'Show Items'}
                  </button>
                </div>
                
                {expandedList === list._id && (
                  <div className="border-t border-gray-200">
                    <div className="overflow-x-auto">
                      <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                          <tr>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              First Name
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Phone
                            </th>
                            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Notes
                            </th>
                          </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                          {list.items.map((item, index) => (
                            <tr key={index}>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                {item.firstName}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                {item.phone}
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500">
                                {item.notes}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Lists;