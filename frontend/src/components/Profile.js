import { toast } from "react-toastify";
import React from "react"
import axios from "axios";
//import Styles from '../styles/Register.module.css'
import { useState, useEffect } from 'react';
import jwt from 'jwt-decode'
import { Link } from "react-router-dom";


export default function Profile() {



    const [firstname, setFirstName] = useState('')
    const [lastname, setLastName] = useState('')
    const [age, setAge] = useState('')
    const [email, setEmail] = useState('')
    const [dob, setDob] = useState('')
    const [password, setPassword] = useState('')
    const [role, setRole] = useState('')


    useEffect(() => {

        const fetchProfileDetails = async () => {
            const token = localStorage.getItem('token')
            const decoded = jwt(token);
            const userId = decoded.userId;

            try {


                const response = await axios.post("http://localhost:3017/auth/profile", { userId });


                setFirstName(response.data.firstname)
                setLastName(response.data.lastname)
                setAge(response.data.age)
                setEmail(response.data.email)
                setDob(response.data.dob)
                setPassword(response.data.password)
                setRole(response.data.role)

                //window.location.reload(true);
            } catch (error) {
                toast.error('Data Load Unsuccessfull' + error);
                console.log(error);
            }
        };
        fetchProfileDetails();
        // toast.success(firstname);

    }, [])




    const deleteProfileDetails = async () => {
        if (!window.confirm("Delete your account permanently?")) return;

        const token = localStorage.getItem('token')
        const decoded = jwt(token);
        const userId = decoded.userId;

        try {

            const response = await axios.post("http://localhost:3017/auth/deleteUser", { userId });

            sessionStorage.setItem("flash", "Profile deleted");

            localStorage.clear();
            window.location.href = '/login';



            //window.location.reload(true);
        } catch (error) {
            toast.error('Delete unsuccessful' + error);
            console.log(error);
        }
    };



    const updateProfileDetails = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token')
        const decoded = jwt(token);
        const userId = decoded.userId;

        try {


            const response = await axios.put("http://localhost:3017/auth/updateUser", { userId, firstname, lastname, age, dob });
            toast.success("Profile updated");




            //window.location.reload(true);
        } catch (error) {
            toast.error('Update unsuccessful' + error);
            console.log(error);
        }
    };

    return (

        <div style={{ height: '90vh', backgroundColor: '#0dcaf036', fontFamily: 'Arial, sans-serif', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ width: '50%', maxWidth: '600px', padding: '20px', boxShadow: '0 0 10px rgba(0,0,0,0.1)', borderRadius: '10px', backgroundColor: '#fff' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2rem', marginBottom: '20px', color: '#333' }}>User Profile</h2>
        <form>
          <div className="mb-3 row">
            <label htmlFor="firstNameInput" className="col-sm-3 col-form-label">First Name</label>
            <div className="col-sm-9">
              <input type="text" className="form-control" id="firstNameInput" value={firstname} onChange={e => setFirstName(e.target.value)} placeholder="Enter First Name" />
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="LastNameInput" className="col-sm-3 col-form-label">Last Name</label>
            <div className="col-sm-9">
              <input type="text" className="form-control" id="LastNameInput" value={lastname} onChange={e => setLastName(e.target.value)} placeholder="Enter Last Name" />
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="exampleInputEmail1" className="col-sm-3 col-form-label">Email</label>
            <div className="col-sm-9">
              <input type="text" className="form-control" id="exampleInputEmail1" value={email} onChange={e => setEmail(e.target.value)} readOnly />
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="AgeInput" className="col-sm-3 col-form-label">Age</label>
            <div className="col-sm-9">
              <input type="number" className="form-control" id="AgeInput" value={age} onChange={e => setAge(e.target.value)} placeholder="Enter Age" />
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="DobInput" className="col-sm-3 col-form-label">DOB</label>
            <div className="col-sm-9">
              <input type="date" className="form-control" id="DobInput" value={dob} onChange={e => setDob(e.target.value)} />
            </div>
          </div>
          <div className="mb-3 row">
            <label htmlFor="RoleInput" className="col-sm-3 col-form-label">Role</label>
            <div className="col-sm-9">
              <input type="text" className="form-control" id="RoleInput" value={role} onChange={e => setRole(e.target.value)} placeholder="Role" readOnly />
            </div>
          </div>
          <div className="mb-3 row">
            <div className="col-sm-6">
              <button type="button" className="btn btn-primary" onClick={updateProfileDetails}>Update</button>
            </div>
            <div className="col-sm-6">
              <button type="button" className="btn btn-danger" onClick={deleteProfileDetails}>Delete</button>
            </div>
          </div>
        </form>
      </div>
    </div>
    







    )
}