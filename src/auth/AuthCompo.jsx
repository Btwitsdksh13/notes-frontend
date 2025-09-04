import React, { useState } from 'react';
import {
    Card,
    Form,
    CardBody,
    CardHeader,
    CardSubtitle,
    CardTitle,
    Container,
    FormControl,
    FormGroup,
    Row,
    FormLabel,
    Button,
    Alert
} from 'react-bootstrap';
import { useForm } from 'react-hook-form';
import axios from 'axios';
import { useAlertMessage } from '../components/useAlertMessage';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faEnvelope,
    faUser,
    faSyncAlt,
    faLock,
    faSignInAlt,
    faUserPlus
} from '@fortawesome/free-solid-svg-icons';
import './authCompo.css';

export const AuthComp = ({ onLoginSuccess }) => {
    const [isLogin, setIsLogin] = useState(true);
    const { register, handleSubmit, reset, formState: { errors } } = useForm();
    const { alertMessage, alertVariant, showAlertMessage } = useAlertMessage();
    const navigate = useNavigate();

    const onSubmit = async (data) => {
        const url = isLogin
            ? 'http://localhost:8080/api/users/login'
            : 'http://localhost:8080/api/users/create';

        const payload = isLogin
            ? { email: data.email, password: data.password }
            : { name: data.name, email: data.email, password: data.password };

        try {
            const response = await axios.post(url, payload);

            if (isLogin) {
                if (response.status === 200) {
                    showAlertMessage('Account Logged in Successfully ✅', 'success');
                    sessionStorage.setItem('email', data.email);
                    onLoginSuccess();
                    navigate('/home');
                }
            } else {
                if (response.status === 201) {
                    showAlertMessage('User Created Successfully 🎉', 'success');
                    sessionStorage.setItem('email', data.email);
                    navigate('/home');
                }
            }
        } catch (err) {
            console.error(isLogin ? 'Login error:' : 'Signup error:', err);

            if (err.response) {
                const { status, data } = err.response;

                if (isLogin && status === 401) {
                    showAlertMessage('❌ Invalid email or password', 'danger');
                } else if (!isLogin && status === 409) {
                    showAlertMessage('⚠️ Email already exists. Try another.', 'warning');
                } else if (status === 400 && data.errors) {
                    // Validation errors from backend
                    const validationMsg = Object.values(data.errors).join(', ');
                    showAlertMessage(`Validation failed: ${validationMsg}`, 'danger');
                } else {
                    showAlertMessage(data.message || 'Unexpected error occurred', 'danger');
                }
            } else {
                // No response (server down, CORS, network issue)
                showAlertMessage('🚨 Server not reachable. Check if backend is running.', 'danger');
            }
        }
    };


    const toggleForm = () => {
        setIsLogin(!isLogin);
        reset();
    };

    return (
        <Container>
            <Row>
                <Card>
                    <CardHeader>
                        <CardTitle>
                            <h2>
                                <FontAwesomeIcon icon={isLogin ? faSignInAlt : faUserPlus} />{' '}
                                {isLogin ? 'Login' : 'Create Account'}
                            </h2>
                        </CardTitle>
                        <CardSubtitle className="fw-bold text-sm text-muted">
                            Please fill out the form to {isLogin ? 'login' : 'create an account'}.
                        </CardSubtitle>
                    </CardHeader>
                    <CardBody>
                        <Form onSubmit={handleSubmit(onSubmit)}>
                            {/* Name only in Signup */}
                            {!isLogin && (
                                <FormGroup>
                                    <FormLabel>
                                        <FontAwesomeIcon icon={faUser} /> Name
                                    </FormLabel>
                                    <FormControl
                                        type="text"
                                        {...register('name', { required: 'Name is required!' })}
                                    />
                                    {errors.name && <p className="text-danger">{errors.name.message}</p>}
                                </FormGroup>
                            )}

                            {/* Email */}
                            <FormGroup>
                                <FormLabel>
                                    <FontAwesomeIcon icon={faEnvelope} /> Email
                                </FormLabel>
                                <FormControl
                                    type="email"
                                    {...register('email', { required: 'Email is required!' })}
                                />
                                {errors.email && <p className="text-danger">{errors.email.message}</p>}
                            </FormGroup>

                            {/* Password */}
                            <FormGroup>
                                <FormLabel>
                                    <FontAwesomeIcon icon={faLock} /> Password
                                </FormLabel>
                                <FormControl
                                    type="password"
                                    {...register('password', { required: 'Password is required!' })}
                                />
                                {errors.password && <p className="text-danger">{errors.password.message}</p>}
                            </FormGroup>

                            <Button
                                type="submit"
                                className="btn btn-primary mt-3 p-3 d-block w-50 rounded-pill"
                            >
                                <FontAwesomeIcon icon={isLogin ? faSignInAlt : faUserPlus} />{' '}
                                {isLogin ? 'Login' : 'Create Account'}
                            </Button>
                        </Form>

                        <Button className="btn btn-secondary mt-3" onClick={toggleForm}>
                            <FontAwesomeIcon icon={faSyncAlt} />{' '}
                            {isLogin ? 'Switch to Create Account' : 'Switch to Login'}
                        </Button>
                    </CardBody>
                </Card>

                {alertMessage && (
                    <Alert className="fw-bold mt-3" variant={alertVariant}>
                        {alertMessage}
                    </Alert>
                )}
            </Row>
        </Container>
    );
};
