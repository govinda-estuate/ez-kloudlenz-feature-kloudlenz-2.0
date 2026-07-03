import React from 'react';
//import $ from 'jquery';
// import 'bootstrap-datepicker';
//import 'react-datepicker/dist/react-datepicker.css';



export default class Datepic extends React.Component {
    constructor(props) {
        super(props)
        this.state = {
        }
        this.error = { errorDivClass: '', errorMsg: '', errorIconClass: 'fa fa-times-circle' };
        //To initialize datepicker
        
    }

    onChangeValue(value, error, props) {

       

    }

    render() {
      //  const style1 = this.props.style.content;
        return (
            <div className={"form-group " + this.error.errorDivClass} id={this.props.id}>
                {this.props.labelVisible ? <label className="col-sm-4 control-label no-padding-right" style={{ textAlign: 'right' }}> {this.props.label}{this.props.validationType != "" ? <span className="errorsymbol"> *</span> : " "} </label> : ""}
                <div className="col-sm-8" >
                    <div className="col-sm-10" style={{ padding: "0px" }}>
                          {this.props.addOnClass != '' ? <span style={{ padding: "5px" }} className="input-group-addon"><i className={this.props.addOnValue}></i></span> : <span style={{ padding: "5px" }} className="input-group-addon">{this.props.addOnValue}</span>}
                            {this.props.readonly === 'readonly' ? <input readOnly className={"form-control col-sm-7 col-md-8 input-sm " + this.props.textBoxClass + " txt" + this.props.id} data-date-end-date={this.props.endDate} data-date-start-Date={this.props.startDate} onChange={(e) => this.onChangeValue(e.target.value, this.error, this.props)} type="text" placeholder={this.props.placeholder} /> : <input className={"form-control col-sm-7 col-md-8 input-sm " + this.props.textBoxClass + " txt" + this.props.id} onChange={(e) => this.onChangeValue(e.target.value, this.error, this.props)} data-date-end-date={this.props.endDate} data-date-start-Date={this.props.startDate} type="text" placeholder={this.props.placeholder} />}
                            
                          <i id={"icon" + this.props.id} className={this.error.errorIconClass} className="col-sm-9" style={{ marginLeft: "-18px", marginTop: "7px", position: "absolute", fontSize: "15px", zIndex: '99' }}></i>
               
                    </div>
                </div>
                <span id={"spn" + this.props.id}  className={this.props.spnErrClass + this.props.spanLength} style={{ color: "#D16E6C" }}>{this.error.errorSpanMsg}</span>
            </div>
        )
    }
}



