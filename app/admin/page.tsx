'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Trash2, Plus, Settings, Ticket, Home, BarChart3, Download, Edit, Search, Calendar, QrCode } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import Link from 'next/link'
import AdminStatistics from '@/components/admin-statistics'
import QRCodeComponent from '@/components/qr-code'

interface Prize {
  id: string
  name: string
  color: string
  probability: number
}

interface TicketData {
  code: string
  username: string
  spinsRemaining: number
  createdAt: string
  usedSpins: number
  predeterminedPrize?: string
  expiryDate?: string
}

interface SpinLog {
  username: string
  prize: string
  timestamp: string
  ticketCode: string
}

interface GlobalSettings {
  defaultSpins: number
  soundEnabled: boolean
  confettiEnabled: boolean
  ticketExpiry: number
}

export default function AdminPage() {
  const [password, setPassword] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  
  // Prizes Management
  const [prizes, setPrizes] = useState<Prize[]>([])
  const [newPrize, setNewPrize] = useState({ name: '', color: '#ef4444', probability: 10 })
  
  // Tickets Management
  const [tickets, setTickets] = useState<TicketData[]>([])
  const [newTicket, setNewTicket] = useState({ 
    username: '', 
    spinsRemaining: 5, 
    predeterminedPrize: '',
    expiryDays: 7
  })
  
  // Bulk Generate
  const [bulkCount, setBulkCount] = useState(1)
  const [bulkPrefix, setBulkPrefix] = useState('USER')
  
  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'expired' | 'used'>('all')
  
  // Edit Ticket
  const [editingTicket, setEditingTicket] = useState<TicketData | null>(null)
  const [editSpins, setEditSpins] = useState(0)
  
  // Spin Logs
  const [spinLogs, setSpinLogs] = useState<SpinLog[]>([])
  
  // QR Code
  const [qrTicket, setQrTicket] = useState<TicketData | null>(null)
  
  // Global Settings
  const [settings, setSettings] = useState<GlobalSettings>({
    defaultSpins: 5,
    soundEnabled: true,
    confettiEnabled: true,
    ticketExpiry: 7
  })

  useEffect(() => {
    if (isAuthenticated) {
      loadData()
    }
  }, [isAuthenticated])

  const loadData = () => {
    // Load prizes
    const savedPrizes = localStorage.getItem('admin_prizes')
    if (savedPrizes) {
      setPrizes(JSON.parse(savedPrizes))
    } else {
      const defaultPrizes: Prize[] = [
        { id: '1', name: 'Yamaha R15 V4', color: '#ef4444', probability: 5 },
        { id: '2', name: 'Saldo 2.500.000', color: '#3b82f6', probability: 10 },
        { id: '3', name: 'Saldo 50.000', color: '#a855f7', probability: 20 },
        { id: '4', name: 'iPhone 15 Pro Max', color: '#ec4899', probability: 8 },
        { id: '5', name: 'Emas 50 Gram', color: '#eab308', probability: 12 },
        { id: '6', name: 'Saldo Gratis', color: '#f97316', probability: 25 },
        { id: '7', name: 'PS5', color: '#10b981', probability: 10 },
        { id: '8', name: 'Rolex Watch', color: '#06b6d4', probability: 10 },
      ]
      setPrizes(defaultPrizes)
      localStorage.setItem('admin_prizes', JSON.stringify(defaultPrizes))
    }

    // Load tickets
    const savedTickets = localStorage.getItem('admin_tickets')
    if (savedTickets) {
      setTickets(JSON.parse(savedTickets))
    }
    
    // Load spin logs
    const savedLogs = localStorage.getItem('spin_logs')
    if (savedLogs) {
      setSpinLogs(JSON.parse(savedLogs))
    }
    
    // Load settings
    const savedSettings = localStorage.getItem('admin_settings')
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings))
    }
  }

  const handleLogin = () => {
    if (password === 'admin123') {
      setIsAuthenticated(true)
      localStorage.setItem('admin_auth', 'true')
    } else {
      alert('Password salah!')
    }
  }

  const savePrizes = (updatedPrizes: Prize[]) => {
    setPrizes(updatedPrizes)
    localStorage.setItem('admin_prizes', JSON.stringify(updatedPrizes))
  }

  const saveTickets = (updatedTickets: TicketData[]) => {
    setTickets(updatedTickets)
    localStorage.setItem('admin_tickets', JSON.stringify(updatedTickets))
  }
  
  const saveSettings = (updatedSettings: GlobalSettings) => {
    setSettings(updatedSettings)
    localStorage.setItem('admin_settings', JSON.stringify(updatedSettings))
  }

  const addPrize = () => {
    if (!newPrize.name) {
      alert('Nama hadiah harus diisi!')
      return
    }

    const prize: Prize = {
      id: Date.now().toString(),
      name: newPrize.name,
      color: newPrize.color,
      probability: newPrize.probability
    }

    savePrizes([...prizes, prize])
    setNewPrize({ name: '', color: '#ef4444', probability: 10 })
  }

  const deletePrize = (id: string) => {
    savePrizes(prizes.filter(p => p.id !== id))
  }

  const updatePrizeProbability = (id: string, probability: number) => {
    savePrizes(prizes.map(p => p.id === id ? { ...p, probability } : p))
  }

  const generateTicket = () => {
    if (!newTicket.username) {
      alert('Username harus diisi!')
      return
    }

    const code = `SPIN-${Date.now().toString(36).toUpperCase()}`
    const expiryDate = new Date()
    expiryDate.setDate(expiryDate.getDate() + newTicket.expiryDays)
    
    const ticket: TicketData = {
      code,
      username: newTicket.username,
      spinsRemaining: newTicket.spinsRemaining,
      createdAt: new Date().toISOString(),
      usedSpins: 0,
      predeterminedPrize: newTicket.predeterminedPrize || undefined,
      expiryDate: expiryDate.toISOString()
    }

    saveTickets([...tickets, ticket])
    setNewTicket({ username: '', spinsRemaining: settings.defaultSpins, predeterminedPrize: '', expiryDays: settings.ticketExpiry })
    
    let message = `Tiket berhasil dibuat!\nKode: ${code}\nUsername: ${ticket.username}\nKadaluarsa: ${expiryDate.toLocaleDateString('id-ID')}`
    if (ticket.predeterminedPrize) {
      message += `\nHadiah Ditentukan: ${ticket.predeterminedPrize}`
    }
    alert(message)
  }
  
  const bulkGenerateTickets = () => {
    if (bulkCount < 1 || bulkCount > 100) {
      alert('Jumlah tiket harus antara 1-100')
      return
    }
    
    const newTickets: TicketData[] = []
    const expiryDate = new Date()
    expiryDate.setDate(expiryDate.getDate() + settings.ticketExpiry)
    
    for (let i = 1; i <= bulkCount; i++) {
      const code = `SPIN-${Date.now().toString(36).toUpperCase()}-${i}`
      newTickets.push({
        code,
        username: `${bulkPrefix}${i}`,
        spinsRemaining: settings.defaultSpins,
        createdAt: new Date().toISOString(),
        usedSpins: 0,
        expiryDate: expiryDate.toISOString()
      })
    }
    
    saveTickets([...tickets, ...newTickets])
    alert(`${bulkCount} tiket berhasil dibuat!`)
    setBulkCount(1)
    setBulkPrefix('USER')
  }

  const deleteTicket = (code: string) => {
    if (confirm('Yakin ingin menghapus tiket ini?')) {
      saveTickets(tickets.filter(t => t.code !== code))
    }
  }
  
  const editTicket = (ticket: TicketData) => {
    setEditingTicket(ticket)
    setEditSpins(ticket.spinsRemaining)
  }
  
  const saveEditTicket = () => {
    if (editingTicket) {
      saveTickets(tickets.map(t => 
        t.code === editingTicket.code 
          ? { ...t, spinsRemaining: editSpins }
          : t
      ))
      setEditingTicket(null)
      alert('Tiket berhasil diupdate!')
    }
  }
  
  const exportToCSV = () => {
    const headers = ['Kode Tiket', 'Username', 'Spin Tersisa', 'Spin Terpakai', 'Hadiah Ditentukan', 'Tanggal Dibuat', 'Kadaluarsa']
    const rows = tickets.map(t => [
      t.code,
      t.username,
      t.spinsRemaining,
      t.usedSpins,
      t.predeterminedPrize || '-',
      new Date(t.createdAt).toLocaleDateString('id-ID'),
      t.expiryDate ? new Date(t.expiryDate).toLocaleDateString('id-ID') : '-'
    ])
    
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `tickets-${Date.now()}.csv`
    a.click()
  }
  
  const isTicketExpired = (ticket: TicketData) => {
    if (!ticket.expiryDate) return false
    return new Date(ticket.expiryDate) < new Date()
  }
  
  const getFilteredTickets = () => {
    let filtered = tickets
    
    if (searchQuery) {
      filtered = filtered.filter(t => 
        t.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.username.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }
    
    if (filterStatus !== 'all') {
      filtered = filtered.filter(t => {
        if (filterStatus === 'active') return t.spinsRemaining > 0 && !isTicketExpired(t)
        if (filterStatus === 'expired') return isTicketExpired(t)
        if (filterStatus === 'used') return t.spinsRemaining === 0
        return true
      })
    }
    
    return filtered
  }

  const totalProbability = prizes.reduce((sum, p) => sum + p.probability, 0)

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="text-2xl">Admin Login</CardTitle>
            <CardDescription>Masukkan password untuk mengakses dashboard</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Masukkan password admin"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
              />
            </div>
            <Button onClick={handleLogin} className="w-full">
              Login
            </Button>
            <p className="text-sm text-muted-foreground text-center">
              Default password: <code className="bg-muted px-2 py-1 rounded">admin123</code>
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const filteredTickets = getFilteredTickets()

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
          <div className="flex gap-2">
            <Link href="/">
              <Button variant="outline">
                <Home className="mr-2 h-4 w-4" />
                Kembali ke Spin
              </Button>
            </Link>
            <Button
              variant="destructive"
              onClick={() => {
                setIsAuthenticated(false)
                localStorage.removeItem('admin_auth')
              }}
            >
              Logout
            </Button>
          </div>
        </div>

        <Tabs defaultValue="statistics" className="space-y-4">
          <TabsList className="grid w-full max-w-3xl grid-cols-4">
            <TabsTrigger value="statistics">
              <BarChart3 className="mr-2 h-4 w-4" />
              Statistik
            </TabsTrigger>
            <TabsTrigger value="tickets">
              <Ticket className="mr-2 h-4 w-4" />
              Tiket
            </TabsTrigger>
            <TabsTrigger value="prizes">
              <Settings className="mr-2 h-4 w-4" />
              Hadiah
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="mr-2 h-4 w-4" />
              Pengaturan
            </TabsTrigger>
          </TabsList>

          <TabsContent value="statistics" className="space-y-4">
            <AdminStatistics tickets={tickets} prizes={prizes} spinLogs={spinLogs} />
          </TabsContent>

          <TabsContent value="tickets" className="space-y-4">
            {/* Generate Single Ticket */}
            <Card>
              <CardHeader>
                <CardTitle>Buat Tiket Baru</CardTitle>
                <CardDescription>Generate tiket spin untuk pengguna</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      placeholder="Nama pengguna"
                      value={newTicket.username}
                      onChange={(e) => setNewTicket({ ...newTicket, username: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="spins">Jumlah Spin</Label>
                    <Input
                      id="spins"
                      type="number"
                      min="1"
                      value={newTicket.spinsRemaining}
                      onChange={(e) => setNewTicket({ ...newTicket, spinsRemaining: parseInt(e.target.value) || 1 })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expiry">Kadaluarsa (hari)</Label>
                    <Input
                      id="expiry"
                      type="number"
                      min="1"
                      value={newTicket.expiryDays}
                      onChange={(e) => setNewTicket({ ...newTicket, expiryDays: parseInt(e.target.value) || 7 })}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="prize">Hadiah Ditentukan (Opsional)</Label>
                  <select
                    id="prize"
                    className="w-full px-3 py-2 border border-input bg-background rounded-md"
                    value={newTicket.predeterminedPrize}
                    onChange={(e) => setNewTicket({ ...newTicket, predeterminedPrize: e.target.value })}
                  >
                    <option value="">Random (Berdasarkan Probabilitas)</option>
                    {prizes.map((prize) => (
                      <option key={prize.id} value={prize.name}>
                        {prize.name} ({prize.probability}%)
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-muted-foreground">
                    Jika dipilih, user akan selalu mendapat hadiah ini saat spin pertama kali
                  </p>
                </div>
                <Button onClick={generateTicket} className="w-full">
                  <Plus className="mr-2 h-4 w-4" />
                  Generate Tiket
                </Button>
              </CardContent>
            </Card>
            
            {/* Bulk Generate */}
            <Card>
              <CardHeader>
                <CardTitle>Bulk Generate Tiket</CardTitle>
                <CardDescription>Buat banyak tiket sekaligus</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="bulk-count">Jumlah Tiket</Label>
                    <Input
                      id="bulk-count"
                      type="number"
                      min="1"
                      max="100"
                      value={bulkCount}
                      onChange={(e) => setBulkCount(parseInt(e.target.value) || 1)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bulk-prefix">Prefix Username</Label>
                    <Input
                      id="bulk-prefix"
                      placeholder="USER"
                      value={bulkPrefix}
                      onChange={(e) => setBulkPrefix(e.target.value)}
                    />
                  </div>
                  <div className="flex items-end">
                    <Button onClick={bulkGenerateTickets} className="w-full">
                      <Plus className="mr-2 h-4 w-4" />
                      Generate {bulkCount} Tiket
                    </Button>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">
                  Tiket akan dibuat dengan username: {bulkPrefix}1, {bulkPrefix}2, ...
                </p>
              </CardContent>
            </Card>

            {/* Search & Filter */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Daftar Tiket ({filteredTickets.length})</CardTitle>
                    <CardDescription>Kelola semua tiket yang telah dibuat</CardDescription>
                  </div>
                  <Button onClick={exportToCSV} variant="outline">
                    <Download className="mr-2 h-4 w-4" />
                    Export CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Cari tiket atau username..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                  </div>
                  <select
                    className="px-3 py-2 border border-input bg-background rounded-md"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as any)}
                  >
                    <option value="all">Semua Status</option>
                    <option value="active">Aktif</option>
                    <option value="used">Habis Dipakai</option>
                    <option value="expired">Kadaluarsa</option>
                  </select>
                </div>
                
                <div className="space-y-2">
                  {filteredTickets.length === 0 ? (
                    <p className="text-muted-foreground text-center py-8">Tidak ada tiket ditemukan</p>
                  ) : (
                    <div className="space-y-2 max-h-[500px] overflow-y-auto">
                      {filteredTickets.map((ticket) => {
                        const expired = isTicketExpired(ticket)
                        return (
                          <div
                            key={ticket.code}
                            className={`flex items-center justify-between p-4 border rounded-lg ${expired ? 'bg-red-500/10 border-red-500/30' : 'bg-card'}`}
                          >
                            <div className="flex-1">
                              <div className="flex items-center gap-4 flex-wrap">
                                <div>
                                  <p className="font-mono font-bold text-lg">{ticket.code}</p>
                                  <p className="text-sm text-muted-foreground">Username: {ticket.username}</p>
                                </div>
                                <div className="text-sm">
                                  <p>Spin Tersisa: <span className={`font-bold ${ticket.spinsRemaining > 0 ? 'text-green-500' : 'text-red-500'}`}>{ticket.spinsRemaining}</span></p>
                                  <p className="text-muted-foreground">Terpakai: {ticket.usedSpins}</p>
                                </div>
                                {ticket.predeterminedPrize && (
                                  <div className="text-sm">
                                    <p className="text-amber-500 font-semibold">Hadiah: {ticket.predeterminedPrize}</p>
                                    <p className="text-xs text-muted-foreground">Ditentukan admin</p>
                                  </div>
                                )}
                                <div className="text-xs text-muted-foreground">
                                  <p className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {new Date(ticket.createdAt).toLocaleDateString('id-ID')}
                                  </p>
                                  {ticket.expiryDate && (
                                    <p className={expired ? 'text-red-500 font-semibold' : ''}>
                                      Exp: {new Date(ticket.expiryDate).toLocaleDateString('id-ID')}
                                      {expired && ' (Kadaluarsa)'}
                                    </p>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => setQrTicket(ticket)}
                                  >
                                    <QrCode className="h-4 w-4" />
                                  </Button>
                                </DialogTrigger>
                                <DialogContent>
                                  <DialogHeader>
                                    <DialogTitle>QR Code Tiket</DialogTitle>
                                    <DialogDescription>
                                      Scan QR code ini untuk login cepat
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="flex flex-col items-center gap-4">
                                    {qrTicket && (
                                      <>
                                        <QRCodeComponent value={`${ticket.username}|${ticket.code}`} size={200} />
                                        <div className="text-center">
                                          <p className="font-mono font-bold">{ticket.code}</p>
                                          <p className="text-sm text-muted-foreground">{ticket.username}</p>
                                        </div>
                                      </>
                                    )}
                                  </div>
                                </DialogContent>
                              </Dialog>
                              
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => editTicket(ticket)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="destructive"
                                size="icon"
                                onClick={() => deleteTicket(ticket.code)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="prizes" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Tambah Hadiah Baru</CardTitle>
                <CardDescription>Tambahkan hadiah ke dalam roda spin</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="prize-name">Nama Hadiah</Label>
                    <Input
                      id="prize-name"
                      placeholder="Nama hadiah"
                      value={newPrize.name}
                      onChange={(e) => setNewPrize({ ...newPrize, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="prize-color">Warna</Label>
                    <Input
                      id="prize-color"
                      type="color"
                      value={newPrize.color}
                      onChange={(e) => setNewPrize({ ...newPrize, color: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="prize-prob">Probabilitas (%)</Label>
                    <Input
                      id="prize-prob"
                      type="number"
                      min="1"
                      max="100"
                      value={newPrize.probability}
                      onChange={(e) => setNewPrize({ ...newPrize, probability: parseInt(e.target.value) || 1 })}
                    />
                  </div>
                  <div className="flex items-end">
                    <Button onClick={addPrize} className="w-full">
                      <Plus className="mr-2 h-4 w-4" />
                      Tambah
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Daftar Hadiah ({prizes.length})</CardTitle>
                <CardDescription>
                  Total Probabilitas: <span className={totalProbability === 100 ? 'text-green-500' : 'text-red-500'}>
                    {totalProbability}%
                  </span>
                  {totalProbability !== 100 && ' (Harus 100%)'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {prizes.map((prize) => (
                    <div
                      key={prize.id}
                      className="flex items-center gap-4 p-4 border rounded-lg bg-card"
                    >
                      <div
                        className="w-12 h-12 rounded-lg border-2"
                        style={{ backgroundColor: prize.color }}
                      />
                      <div className="flex-1">
                        <p className="font-semibold">{prize.name}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min="1"
                          max="100"
                          value={prize.probability}
                          onChange={(e) => updatePrizeProbability(prize.id, parseInt(e.target.value) || 1)}
                          className="w-20"
                        />
                        <span className="text-sm text-muted-foreground">%</span>
                      </div>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => deletePrize(prize.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="settings" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Pengaturan Global</CardTitle>
                <CardDescription>Atur konfigurasi default aplikasi</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="default-spins">Default Jumlah Spin</Label>
                  <Input
                    id="default-spins"
                    type="number"
                    min="1"
                    value={settings.defaultSpins}
                    onChange={(e) => {
                      const newSettings = { ...settings, defaultSpins: parseInt(e.target.value) || 5 }
                      saveSettings(newSettings)
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ticket-expiry">Default Kadaluarsa Tiket (hari)</Label>
                  <Input
                    id="ticket-expiry"
                    type="number"
                    min="1"
                    value={settings.ticketExpiry}
                    onChange={(e) => {
                      const newSettings = { ...settings, ticketExpiry: parseInt(e.target.value) || 7 }
                      saveSettings(newSettings)
                    }}
                  />
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-semibold">Sound Effects</p>
                    <p className="text-sm text-muted-foreground">Efek suara saat spin dan menang</p>
                  </div>
                  <button
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.soundEnabled ? 'bg-green-500' : 'bg-gray-300'}`}
                    onClick={() => {
                      const newSettings = { ...settings, soundEnabled: !settings.soundEnabled }
                      saveSettings(newSettings)
                    }}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.soundEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-semibold">Confetti Animation</p>
                    <p className="text-sm text-muted-foreground">Animasi confetti saat menang hadiah</p>
                  </div>
                  <button
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${settings.confettiEnabled ? 'bg-green-500' : 'bg-gray-300'}`}
                    onClick={() => {
                      const newSettings = { ...settings, confettiEnabled: !settings.confettiEnabled }
                      saveSettings(newSettings)
                    }}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${settings.confettiEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        
        {/* Edit Ticket Dialog */}
        {editingTicket && (
          <Dialog open={!!editingTicket} onOpenChange={() => setEditingTicket(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Tiket</DialogTitle>
                <DialogDescription>
                  Ubah jumlah spin untuk tiket {editingTicket.code}
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="edit-spins">Jumlah Spin Baru</Label>
                  <Input
                    id="edit-spins"
                    type="number"
                    min="0"
                    value={editSpins}
                    onChange={(e) => setEditSpins(parseInt(e.target.value) || 0)}
                  />
                </div>
                <div className="flex gap-2">
                  <Button onClick={saveEditTicket} className="flex-1">
                    Simpan
                  </Button>
                  <Button onClick={() => setEditingTicket(null)} variant="outline" className="flex-1">
                    Batal
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  )
}
