import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Viewer3D } from '@/components/DigitalTwin/Viewer3D';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';

const HomeStaging = () => {
    const navigate = useNavigate();
    const [modelUrl, setModelUrl] = useState('');
    const [activeModel, setActiveModel] = useState('');

    const handleLoadModel = () => {
        if (modelUrl) {
            setActiveModel(modelUrl);
        }
    };

    const loadDemoModel = () => {
        // Use a placeholder or known working model for the demo
        setActiveModel('https://storage.googleapis.com/test-bucket/demo-room.glb');
    };

    return (
        <div className="container mx-auto py-8 px-4 max-w-6xl">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Home Staging 3D</h1>
                    <p className="text-muted-foreground mt-2">
                        Visualisez et personnalisez les intérieurs en un clic grâce à l'IA.
                    </p>
                </div>
                <Button variant="outline" onClick={() => navigate(-1)}>
                    Retour
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {/* Tools sidebar */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Charger un modèle</CardTitle>
                            <CardDescription>Entrez l'URL d'un fichier .glb ou .usdz</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Input
                                placeholder="https://..."
                                value={modelUrl}
                                onChange={(e) => setModelUrl(e.target.value)}
                            />
                            <Button className="w-full" onClick={handleLoadModel}>
                                Charger
                            </Button>

                            <div className="relative py-2">
                                <div className="absolute inset-0 flex items-center">
                                    <span className="w-full border-t" />
                                </div>
                                <div className="relative flex justify-center text-xs uppercase">
                                    <span className="bg-background px-2 text-muted-foreground">ou</span>
                                </div>
                            </div>

                            <Button variant="secondary" className="w-full" onClick={loadDemoModel}>
                                Charger la Démo
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>Instructions</CardTitle>
                        </CardHeader>
                        <CardContent className="text-sm space-y-2 text-muted-foreground">
                            <p>1. Chargez un jumeau numérique 3D.</p>
                            <p>2. Utilisez les sélecteurs de style pour modifier les matériaux.</p>
                            <p>3. Les changements (Moderne, Industriel, etc.) s'appliquent en temps réel.</p>
                            <p className="mt-4 font-semibold text-primary">Idéal pour les visites virtuelles et la projection des acquéreurs.</p>
                        </CardContent>
                    </Card>
                </div>

                {/* 3D Viewer Area */}
                <div className="md:col-span-2 bg-neutral-900 rounded-xl overflow-hidden min-h-[600px] flex flex-col items-center justify-center relative border shadow-lg">
                    {activeModel ? (
                        <div className="w-full h-full absolute inset-0">
                            <Viewer3D modelUrl={activeModel} />
                        </div>
                    ) : (
                        <div className="text-center p-8">
                            <div className="w-16 h-16 mx-auto mb-4 bg-primary/20 rounded-full flex items-center justify-center">
                                <span className="text-2xl">🪄</span>
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">Espace de Staging</h3>
                            <p className="text-neutral-400 max-w-sm mx-auto">
                                Chargez un modèle 3D pour commencer à modifier les matériaux et appliquer vos styles de décoration.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default HomeStaging;
