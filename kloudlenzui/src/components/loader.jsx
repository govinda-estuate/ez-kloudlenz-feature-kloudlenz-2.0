import React, { Component } from 'react';

class Loader extends Component {

    render() {
        return (
            <div>
                <div id="myOverlay"></div>
                <div id="loader"></div>
            </div>
        )
    }
}

export default Loader;