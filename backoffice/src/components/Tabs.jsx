import React, { useState } from 'react';
import { TabContext } from './utils/TabContext';

const Tabs = ({ children, activeTab, setActiveTab }) => {

	return (
		<TabContext.Provider value={{ activeTab, setActiveTab }}>
			<div>
				<div className="tab-buttons">
					{children.map((tab, index) => (
						<button
							key={index}
							className={activeTab === index ? 'active' : ''}
							onClick={() => setActiveTab(index)}
						>
							{tab.props.label}
						</button>
					))}
				</div>
				<div className="tab-content">
					{React.cloneElement(children[activeTab], { setActiveTab })}
				</div>
			</div>
		</TabContext.Provider>
	);
};

export default Tabs;
