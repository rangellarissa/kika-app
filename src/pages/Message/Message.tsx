import './message.scss';
import { useSeo } from '../../lib/seo';

import { Alert, Box, Button, FormGroup, Input, Snackbar, TextField } from "@mui/material";
import { useEffect, useState } from "react";

import BackButton from '../../components/backButton/BackButton';
import emailjs from '@emailjs/browser';
import { useLocation } from "react-router-dom";

const Message = () => {
    useSeo({ title: 'Contato', description: 'Entre em contato com a artista visual Kika Carvalho.' });
    const location = useLocation();
    const currentImage = location.state?.currentImage;
    const workName = location.state?.workName;

    // null while there is nothing to tell the visitor.
    const [result, setResult] = useState<'success' | 'error' | null>(null);
    const [sending, setSending] = useState(false);
    const [nome, setNome] = useState('');
    const [telefone, setTelefone] = useState('');
    const [email, setEmail] = useState('');
    const [mensagem, setMensagem] = useState('');

    const handleClose = () => setResult(null);

    function validateEmail(input: string) {
        let error
        let validRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$/;
      
        if (input.match(validRegex) || input==='' ) {
        
          error = false;
      
        } else {      
           error = true;
        }
        return error
    }

    async function sendEmail(e: any){
        e.preventDefault();
        if (sending) return;

        if (nome === '' || email === '' || mensagem === ''){
            alert("Preencha todos os campos");
            return;
        }

        if (validateEmail(email)){
            setEmail('');
            alert("Preencha um email válido");
            return;
        };

        const templateParams = {
            from_name: nome,
            message: mensagem,
            email: email,
            image_url: currentImage,
            subject: workName,
            from_number: telefone,
        }
        
        setSending(true);
        setResult(null);
        try {
            await emailjs.send('service_ldf1096', 'template_xhftvkg', templateParams, 'TxaQDVB72z6zI1ORc');
            setNome('');
            setEmail('');
            setMensagem('');
            setTelefone('');
            setResult('success');
        } catch (error) {
            // The fields are kept, so the visitor can try again.
            console.error('Erro ao enviar email:', error);
            setResult('error');
        } finally {
            setSending(false);
        }
    }

    return (
        <div className="messagePage">
            <BackButton />
            <div className="messagePage__content" >
                <div className="messagePage__content--header">
                    <h1>Contato</h1>
                    <p>Envie uma mensagem</p>
                </div>
                <Box
                    component="form"
                    sx={{
                        '& .MuiTextField-root': { 
                            m: 1, 
                            width: '70vw',
                            maxWidth: 800 
                        },
                    }}
                    noValidate
                    autoComplete="off"
                    onSubmit={sendEmail}
                    className="messagePage__content--form"
                >

                    <TextField
                        error={validateEmail(email)}
                        required
                        id="filled-required"
                        label="Email"
                        variant="filled"
                        placeholder="Digite seu email"
                        onChange={(e) => setEmail(e.target.value)}
                        value={email}
                    />
                    <TextField
                        required
                        id="filled-required"
                        label="Nome Completo"
                        variant="filled"
                        placeholder="Digite seu nome completo"
                        onChange={(e) => setNome(e.target.value)}
                        value={nome}
                    />
                    <TextField
                        id="filled-number"
                        label="Telefone"
                        type="number"
                        variant="filled"
                        helperText='número com DDD'
                        onChange={(e) => setTelefone(e.target.value)}
                        value={telefone}
                    />
                    <div className="messagePage__content--form--image">
                        <TextField
                            id="filled-multiline-static"
                            label="Mensagem"
                            multiline
                            rows={10}
                            placeholder="Digite aqui sua mensagem"
                            variant="filled"
                            onChange={(e) => setMensagem(e.target.value)}
                            value={mensagem}
                            />
                        {currentImage && <img src={currentImage} alt={workName} />}
                    </div>
                    <Input 
                        type="submit" 
                        value={sending ? "Enviando..." : "Enviar"}
                        disabled={sending}
                        style={{
                            margin: '10px',
                            color: 'white',
                            backgroundColor: 'black',
                            padding: '0px 10px',
                        }} 
                    />
                </Box>
            </div>
            <Snackbar 
                open={result !== null} 
                autoHideDuration={result === 'error' ? 8000 : 4000} 
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            >
                <Alert onClose={handleClose} severity={result ?? 'success'} sx={{ width: '100%' }}>
                    {result === 'error'
                        ? 'Não foi possível enviar sua mensagem. Tente novamente.'
                        : 'Email enviado com sucesso!'}
                </Alert>
            </Snackbar>
        </div>
    );
};

export default Message