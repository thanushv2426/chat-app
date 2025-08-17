import React from 'react';
import { Link } from 'react-router-dom';

const HomePage = () => {
  return (
    <div className="container">
      <h1>WELCOME REAL TIME CHAT APP</h1>
      <form>
        <Link to="/login"><button type="button">Login</button></Link>
        <Link to="/register"><button type="button" style={{backgroundColor: '#27cf4eff'}}>Register</button></Link>
      </form>
    </div>
  );
};

export default HomePage;
