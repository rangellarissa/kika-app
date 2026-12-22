import "./projects.scss";
import { useSeo } from "../../lib/seo";

import { useEffect, useState } from "react";

import { Projects as Project } from "../../types/types";
import BackButton from "../../components/backButton/BackButton";
import FormattedText from "../../components/formattedText/FormattedText";

const Projects = () => {
    useSeo({ title: 'Projetos especiais', description: 'Projetos especiais da artista visual Kika Carvalho.' });

    // null while loading, so "Em Construção" does not flash before the list arrives.
    const [data, setData] = useState<Project[] | null>(null);

    useEffect(() => {
        async function fetchData() {
            try {
                const response = await fetch('https://kika-api.vercel.app/api/project');
                const jsonData = await response.json();
                setData(Array.isArray(jsonData) ? jsonData : []);
            } catch {
                setData([]);
            }
        }

        fetchData();
    }, []);

    // Newest year first.
    const projects = [...(data ?? [])].sort((a, b) => (b.ano ?? "").localeCompare(a.ano ?? ""));

    return (
        <div className="projects">
            <BackButton />
            {data && (
                <div className="projects__header">
                    <h1>{projects.length ? "Projetos especiais" : "Em Construção"}</h1>
                </div>
            )}

            {projects.map((project) => (
                <div className="projects__content" key={project.id}>
                    <h2>{project.titulo}</h2>
                    <div className="projects__content--text">
                        <p>{project.ano}</p>
                        {project.tecnica && <p>{project.tecnica}</p>}
                        {project.local && <p>{project.local}</p>}
                        <FormattedText text={project.descricao} />
                    </div>
                    <div className="projects__content--image">
                        {project.imagens?.map((imagem) => (
                            <img key={imagem.id} src={imagem.imageURL} alt={project.titulo} loading="lazy" />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Projects
